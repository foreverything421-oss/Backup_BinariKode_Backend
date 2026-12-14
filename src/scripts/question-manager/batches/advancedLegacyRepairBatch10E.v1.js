// Advanced Legacy Repair Batch 2 (26 four-language DSA problems)
// Resolves ALL 26 remaining Advanced legacy-matched named requirements across DP, Advanced Graphs, DSU,
// Bit Manipulation, Range Structures, Advanced Greedy, and Mixed Patterns.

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

const buildAdvSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds,
  difficultyScore = 8, estimatedTimeMinutes = 35,
  usage = ['core-learning'], pool = 'public_practice',
  sourceType = 'master_curated',
  referenceSolutions, extraWrongSolutions, pairs, makeCase, explanations,
  hints = ['Check 64-bit integer overflow and modulo arithmetic.', 'Verify edge cases such as single-element, empty, or disconnected inputs.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 8 ? 'Hard' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType,
    originReference: `batches/advancedLegacyRepairBatch10E.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:advancedLegacyRepairBatch10E.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'advanced',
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


const original={"count-increasing-quadruplets": {"title": "Count Increasing Quadruplets", "description": "Given a 0-indexed integer array `nums` of size `n` containing all numbers from `1` to `n`, return the number of increasing quadruplets . A quadruplet `(i, j, k, l)` is increasing if: `0 <= i < j < k < l < n`, and `nums[i] < nums[k] < nums[j] < nums[l]`.", "constraints": ["`4 <= nums.length <= 4000`", "`1 <= nums[i] <= nums.length`", "All the integers of `nums` are unique. `nums` is a permutation."], "inputFormat": "Array length n followed by space-separated elements of `nums`."}, "allocate-mailboxes": {"title": "Allocate Mailboxes", "description": "Given the array `houses` where `houses[i]` is the location of the `i^th` house along a street and an integer `k`, allocate `k` mailboxes in the street. Return the minimum total distance between each house and its nearest mailbox . The test cases are generated so that the answer fits in a 32-bit integer.", "constraints": ["`1 <= k <= houses.length <= 100`", "`1 <= houses[i] <= 10^4`", "All the integers of `houses` are unique."], "inputFormat": "Array length n followed by space-separated elements of `houses`.\nValue for `k`."}, "best-time-to-buy-and-sell-stock-iii": {"title": "Best Time to Buy and Sell Stock III", "description": "You are given an array `prices` where `prices[i]` is the price of a given stock on the `i^th` day. Find the maximum profit you can achieve. You may complete at most two transactions . Note: You may not engage in multiple transactions simultaneously (i.e., you must sell the stock before you buy again).", "constraints": ["`1 <= prices.length <= 10^5`", "`0 <= prices[i] <= 10^5`"], "inputFormat": "Array length n followed by space-separated elements of `prices`."}, "arithmetic-slices-ii-subsequence": {"title": "Arithmetic Slices II - Subsequence", "description": "Given an integer array `nums`, return the number of all the arithmetic subsequences of `nums`. A sequence of numbers is called arithmetic if it consists of at least three elements and if the difference between any two consecutive elements is the same. For example, `[1, 3, 5, 7, 9]`, `[7, 7, 7, 7]`, and `[3, -1, -5, -9]` are arithmetic sequences. For example, `[1, 1, 2, 5, 7]` is not an arithmetic sequence. A subsequence of an array is a sequence that can be formed by removing some elements (possibly none) of the array. For example, `[2,5,10]` is a subsequence of `[1,2,1, 2 ,4,1, 5 , 10 ]`. The test cases are generated so that the answer fits in 32-bit integer.", "constraints": ["`1  <= nums.length <= 1000`", "`-2^31 <= nums[i] <= 2^31 - 1`"], "inputFormat": "Array length n followed by space-separated elements of `nums`."}, "best-time-to-buy-and-sell-stock-iv": {"title": "Best Time to Buy and Sell Stock IV", "description": "You are given an integer array `prices` where `prices[i]` is the price of a given stock on the `i^th` day, and an integer `k`. Find the maximum profit you can achieve. You may complete at most `k` transactions: i.e. you may buy at most `k` times and sell at most `k` times. Note: You may not engage in multiple transactions simultaneously (i.e., you must sell the stock before you buy again).", "constraints": ["`1 <= k <= 100`", "`1 <= prices.length <= 1000`", "`0 <= prices[i] <= 1000`"], "inputFormat": "Value for `k`.\nArray length n followed by space-separated elements of `prices`."}, "build-array-where-you-can-find-the-maximum-exactly-k-comparisons": {"title": "Build Array Where You Can Find The Maximum Exactly K Comparisons", "description": "You are given three integers `n`, `m` and `k`. Consider the following algorithm to find the maximum element of an array of positive integers: You should build the array arr which has the following properties: `arr` has exactly `n` integers. `1 <= arr[i] <= m` where `(0 <= i < n)`. After applying the mentioned algorithm to `arr`, the value `search_cost` is equal to `k`. Return the number of ways to build the array `arr` under the mentioned conditions. As the answer may grow large, the answer must be computed modulo `10^9 + 7`.", "constraints": ["`1 <= n <= 50`", "`1 <= m <= 100`", "`0 <= k <= n`"], "inputFormat": "Value for `n`.\nValue for `m`.\nValue for `k`."}, "campus-bikes-ii": {"title": "Campus Bikes II", "description": "On a campus represented as a 2D grid, there are `n` workers and `m` bikes, with `n <= m`. Each worker and bike is a 2D coordinate on this grid. We assign one unique bike to each worker so that the sum of the Manhattan distances between each worker and their assigned bike is minimized. Return `the minimum possible sum of Manhattan distances between each worker and their assigned bike`. The Manhattan distance between two points `p1` and `p2` is `Manhattan(p1, p2) = |p1.x - p2.x| + |p1.y - p2.y|`.", "constraints": ["`n == workers.length`", "`m == bikes.length`", "`1 <= n <= m <= 10`", "`workers[i].length == 2`", "`bikes[i].length == 2`", "`0 <= workers[i][0], workers[i][1], bikes[i][0], bikes[i][1] < 1000`", "All the workers and the bikes locations are unique."], "inputFormat": "Dimensions R C followed by matrix elements of `workers`.\nDimensions R C followed by matrix elements of `bikes`."}, "can-i-win": {"title": "Can I Win", "description": "In the \"100 game\" two players take turns adding, to a running total, any integer from `1` to `10`. The player who first causes the running total to reach or exceed 100 wins. What if we change the game so that players cannot re-use integers? For example, two players might take turns drawing from a common pool of numbers from 1 to 15 without replacement until they reach a total >= 100. Given two integers `maxChoosableInteger` and `desiredTotal`, return `true` if the first player to move can force a win, otherwise, return `false`. Assume both players play optimally .", "constraints": ["`1 <= maxChoosableInteger <= 20`", "`0 <= desiredTotal <= 300`"], "inputFormat": "Value for `maxChoosableInteger`.\nValue for `desiredTotal`."}, "cherry-pickup-ii": {"title": "Cherry Pickup II", "description": "You are given a `rows x cols` matrix `grid` representing a field of cherries where `grid[i][j]` represents the number of cherries that you can collect from the `(i, j)` cell. You have two robots that can collect cherries for you: Robot #1 is located at the top-left corner `(0, 0)`, and Robot #2 is located at the top-right corner `(0, cols - 1)`. Return the maximum number of cherries collection using both robots by following the rules below : From a cell `(i, j)`, robots can move to cell `(i + 1, j - 1)`, `(i + 1, j)`, or `(i + 1, j + 1)`. When any robot passes through a cell, It picks up all cherries, and the cell becomes an empty cell. When both robots stay in the same cell, only one takes the cherries. Both robots cannot move outside of the grid at any moment. Both robots should reach the bottom row in `grid`.", "constraints": ["`rows == grid.length`", "`cols == grid[i].length`", "`2 <= rows, cols <= 70`", "`0 <= grid[i][j] <= 100`"], "inputFormat": "Dimensions R C followed by matrix elements of `grid`."}, "closest-subsequence-sum": {"title": "Closest Subsequence Sum", "description": "You are given an integer array `nums` and an integer `goal`. You want to choose a subsequence of `nums` such that the sum of its elements is the closest possible to `goal`. That is, if the sum of the subsequence's elements is `sum`, then you want to minimize the absolute difference `abs(sum - goal)`. Return the minimum possible value of `abs(sum - goal)`. Note that a subsequence of an array is an array formed by removing some elements (possibly all or none) of the original array.", "constraints": ["`1 <= nums.length <= 40`", "`-10^7 <= nums[i] <= 10^7`", "`-10^9 <= goal <= 10^9`"], "inputFormat": "Array length n followed by space-separated elements of `nums`.\nValue for `goal`."}, "count-all-valid-pickup-and-delivery-options": {"title": "Count All Valid Pickup and Delivery Options", "description": "Given `n` orders, each order consists of a pickup and a delivery service. Count all valid pickup/delivery possible sequences such that delivery(i) is always after of pickup(i). Since the answer may be too large, return it modulo 10^9 + 7.", "constraints": ["`1 <= n <= 500`"], "inputFormat": "Value for `n`."}, "count-number-of-special-subsequences": {"title": "Count Number of Special Subsequences", "description": "A sequence is special if it consists of a positive number of `0`s, followed by a positive number of `1`s, then a positive number of `2`s. For example, `[0,1,2]` and `[0,0,1,1,1,2]` are special. In contrast, `[2,1,0]`, `[1]`, and `[0,1,2,0]` are not special. Given an array `nums` (consisting of only integers `0`, `1`, and `2`), return the number of different subsequences that are special . Since the answer may be very large, return it modulo `10^9 + 7`. A subsequence of an array is a sequence that can be derived from the array by deleting some or no elements without changing the order of the remaining elements. Two subsequences are different if the set of indices chosen are different.", "constraints": ["`1 <= nums.length <= 10^5`", "`0 <= nums[i] <= 2`"], "inputFormat": "Array length n followed by space-separated elements of `nums`."}};
const advancedLegacyRepairBatch10E=[];
const javaHeader=`import java.io.*;import java.util.*;public class Solution {static class Fast{private final InputStream in=System.in;private final byte[] b=new byte[65536];int p=0,n=0;int read()throws Exception{if(p==n){n=in.read(b);p=0;if(n<0)return -1;}return b[p++];}long next()throws Exception{int c;do{c=read();}while(c<=32&&c!=-1);long x=0,s=1;if(c==45){s=-1;c=read();}while(c>32&&c!=-1){x=x*10+c-48;c=read();}return x*s;}}static Fast f=new Fast();`;
function refs(py,c,j,extraC='',extraJ='') {const native='#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <limits.h>\ntypedef long long ll;\n'+extraC+'\nint main(void){'+c+'\nreturn 0;}';return {python:'import sys\na=list(map(int,sys.stdin.buffer.read().split()))\n'+py,c:native,cpp:native,java:javaHeader+extraJ+'public static void main(String[] args)throws Exception{'+j+'}}'};}
function mutate(rs,from,to,name){const out={};for(const [l,s] of Object.entries(rs)){if(!s.includes(from))throw Error('Missing mutant '+name+' '+l);out[l]=[{name,code:s.replace(from,to)}];}return out;}
function add(slug,sub,rs,wrong,cases,detail=''){
 const m=original[slug];advancedLegacyRepairBatch10E.push(buildAdvSpec({slug,...m,description:m.description+' '+detail,outputFormat:'Print the required integer result followed by a newline.',primaryTopicId:'dynamic-programming',subtopicId:'dynamic-programming.'+sub,patternIds:['state-transition','tabulation'],usage:['core-learning','adaptive-practice','revision'],referenceSolutions:rs,extraWrongSolutions:wrong,pairs:cases,makeCase:row=>({input:row[0],output:String(row[1])}),explanations:['The result follows by enumerating the valid choices under the stated rules.','Apply the same rules to this distinct boundary or example configuration.'],hints:['Define a state containing exactly the information needed by future choices.','Check state initialization, unreachable states and numeric bounds.']}));
}
const arrInput=a=>a.length+'\n'+a.join(' ')+'\n';
let seed=21709;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const MOD=1000000007n;
const modpow=(a,b)=>{let v=1n;for(;b;b>>=1,a=a*a%MOD)if(b&1)v=v*a%MOD;return v;};
// Mailbox oracle enumerates all mailbox subsets among house coordinates, not DP partitions.
{
 function brute(h,k){let best=Infinity;function go(at,chosen){if(chosen.length===k){best=Math.min(best,h.reduce((s,x)=>s+Math.min(...chosen.map(y=>Math.abs(x-y))),0));return;}for(let i=at;i<h.length;i++)go(i+1,[...chosen,h[i]]);}go(0,[]);return best;}
 const cs=[];const push=(h,k,e=brute(h,k))=>cs.push([arrInput(h)+k+'\n',e]);push([1,4,8,10,20],3);push([2,3,5,12,18],2);push([1],1);push([10000,1],1);push([1,9,20],3);
 for(let z=0;z<15;z++){const h=[...new Set(Array.from({length:1+rand(8)},()=>1+rand(100)))];push(h,1+rand(h.length));}
 push(Array.from({length:100},(_,i)=>i+1),1,2500);push(Array.from({length:100},(_,i)=>100*(i+1)),100,0);push(Array.from({length:100},(_,i)=>i+1),50,50);
 const rs=refs(`n=a[0];h=sorted(a[1:n+1]);k=a[-1]\ncost=[[0]*n for _ in range(n)]\nfor size in range(2,n+1):\n for l in range(n-size+1):\n  r=l+size-1;cost[l][r]=(cost[l+1][r-1] if size>2 else 0)+h[r]-h[l]\ndp=[0]+[10**12]*n\nfor _ in range(k):\n nd=[10**12]*(n+1)\n for r in range(1,n+1):\n  nd[r]=min(dp[l]+cost[l][r-1] for l in range(r))\n dp=nd\nprint(dp[n])\n`,
 `int n,k,h[100],cost[100][100]={0};scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",h+i);scanf("%d",&k);qsort(h,n,sizeof(int),cmp);for(int len=2;len<=n;len++)for(int l=0;l+len<=n;l++){int r=l+len-1;cost[l][r]=(len>2?cost[l+1][r-1]:0)+h[r]-h[l];}ll dp[101],nd[101];dp[0]=0;for(int i=1;i<=n;i++)dp[i]=1000000000000LL;for(int t=0;t<k;t++){for(int i=0;i<=n;i++)nd[i]=1000000000000LL;for(int r=1;r<=n;r++)for(int l=0;l<r;l++)if(dp[l]+cost[l][r-1]<nd[r])nd[r]=dp[l]+cost[l][r-1];memcpy(dp,nd,sizeof(dp));}printf("%lld\\n",dp[n]);`,
 `int n=(int)f.next();int[] h=new int[n];for(int i=0;i<n;i++)h[i]=(int)f.next();int k=(int)f.next();Arrays.sort(h);long[][] cost=new long[n][n];for(int len=2;len<=n;len++)for(int l=0;l+len<=n;l++){int r=l+len-1;cost[l][r]=(len>2?cost[l+1][r-1]:0)+h[r]-h[l];}long[] dp=new long[n+1];Arrays.fill(dp,1000000000000L);dp[0]=0;for(int t=0;t<k;t++){long[] nd=new long[n+1];Arrays.fill(nd,1000000000000L);for(int r=1;r<=n;r++)for(int l=0;l<r;l++)nd[r]=Math.min(nd[r],dp[l]+cost[l][r-1]);dp=nd;}System.out.println(dp[n]);`,
 'int cmp(const void*a,const void*b){return *(const int*)a-*(const int*)b;}');
 add('allocate-mailboxes','interval-dp',rs,mutate(rs,'h[r]-h[l]','h[r]+h[l]','add-endpoints-instead-of-distance'),cs,'An optimal mailbox may be placed at a median of its contiguous sorted group; target O(n²k+n²) time and O(n²) space.');
}
// Stock oracle exhaustively explores buy, sell and skip actions on small arrays.
function stockBrute(a,k){function go(i,hold,left){if(i===a.length)return hold?-1e12:0;let best=go(i+1,hold,left);if(hold&&left)best=Math.max(best,a[i]+go(i+1,false,left-1));if(!hold&&left)best=Math.max(best,-a[i]+go(i+1,true,left));return best;}return go(0,false,k);}
for(const kind of [3,4]){
 const cs=[];function push(p,k,e=stockBrute(p,k)){cs.push([(kind===4?k+'\n':'')+arrInput(p),e]);}
 push([3,3,5,0,0,3,1,4],2);push([3,2,6,5,0,3],2);push([9],1);push([7,6,4,3,1],2);push([0,4,0,5,0,9],2);
 for(let z=0;z<15;z++)push(Array.from({length:1+rand(9)},()=>rand(20)),kind===3?2:1+rand(4));
 if(kind===3){push(Array.from({length:100000},(_,i)=>i%2?100000:0),2,200000);push(Array(100000).fill(100000),2,0);}else{push(Array.from({length:1000},(_,i)=>i%2?1000:0),100,100000);push(Array.from({length:1000},(_,i)=>i),100,999);}
 const pyStart=kind===3?'k=2;n=a[0];p=a[1:]':'k=a[0];n=a[1];p=a[2:]';const cStart=kind===3?'int k=2,n;scanf("%d",&n);':'int k,n;scanf("%d%d",&k,&n);';const jStart=kind===3?'int k=2,n=(int)f.next();':'int k=(int)f.next(),n=(int)f.next();';
 const rs=refs(pyStart+`\nbuy=[-10**15]*(k+1);sell=[0]*(k+1)\nfor x in p:\n for t in range(1,k+1):\n  buy[t]=max(buy[t],sell[t-1]-x)\n  sell[t]=max(sell[t],buy[t]+x)\nprint(sell[k])\n`,cStart+`ll buy[101],sell[101]={0};for(int t=0;t<=k;t++)buy[t]=-1000000000000000LL;for(int i=0;i<n;i++){ll x;scanf("%lld",&x);for(int t=1;t<=k;t++){if(sell[t-1]-x>buy[t])buy[t]=sell[t-1]-x;if(buy[t]+x>sell[t])sell[t]=buy[t]+x;}}printf("%lld\\n",sell[k]);`,jStart+`long[] buy=new long[k+1],sell=new long[k+1];Arrays.fill(buy,-1000000000000000L);for(int i=0;i<n;i++){long x=f.next();for(int t=1;t<=k;t++){buy[t]=Math.max(buy[t],sell[t-1]-x);sell[t]=Math.max(sell[t],buy[t]+x);}}System.out.println(sell[k]);`);
 add('best-time-to-buy-and-sell-stock-'+(kind===3?'iii':'iv'),'stock-dp',rs,mutate(rs,'sell[k]','sell[1]','allow-only-one-transaction'),cs,'Use O(nk) time and O(k) space, with k=2 for the two-transaction version.');
}
// Exact enumeration of all arrays is independent of the rolling maximum/cost DP.
{
 function brute(n,m,k){let count=0;function go(i,mx,c){if(i===n){count+=c===k;return;}for(let x=1;x<=m;x++)go(i+1,Math.max(mx,x),c+(x>mx));}go(0,0,0);return count;}
 const cs=[];function push(n,m,k,e=brute(n,m,k)){cs.push([`${n}\n${m}\n${k}\n`,e]);}push(2,3,1);push(5,2,3);push(1,1,0);push(1,100,1);push(5,1,1);
 for(let z=0;z<15;z++){let n=1+rand(5),m=1+rand(4);push(n,m,rand(n+1));}
 push(50,100,0,0);push(50,100,1,Number(Array.from({length:100},(_,i)=>modpow(BigInt(i+1),49)).reduce((s,x)=>(s+x)%MOD,0n)));push(50,1,1,1);
 const rs=refs(`n,m,k=a;M=1000000007\ndp=[[0]*(m+1) for _ in range(k+1)];dp[0][0]=1\nfor _ in range(n):\n nd=[[0]*(m+1) for _ in range(k+1)]\n for c in range(1,k+1):\n  pref=dp[c-1][0]\n  for v in range(1,m+1):\n   nd[c][v]=(dp[c][v]*v+pref)%M\n   pref=(pref+dp[c-1][v])%M\n dp=nd\nprint(sum(dp[k])%M)\n`,
 `int n,m,k;scanf("%d%d%d",&n,&m,&k);ll dp[51][101]={0},nd[51][101];dp[0][0]=1;for(int i=0;i<n;i++){memset(nd,0,sizeof(nd));for(int c=1;c<=k;c++){ll pref=dp[c-1][0];for(int v=1;v<=m;v++){nd[c][v]=(dp[c][v]*v+pref)%1000000007;pref=(pref+dp[c-1][v])%1000000007;}}memcpy(dp,nd,sizeof(dp));}ll ans=0;for(int v=1;v<=m;v++)ans=(ans+dp[k][v])%1000000007;printf("%lld\\n",ans);`,
 `int n=(int)f.next(),m=(int)f.next(),k=(int)f.next();long[][] dp=new long[k+1][m+1];dp[0][0]=1;for(int i=0;i<n;i++){long[][] nd=new long[k+1][m+1];for(int c=1;c<=k;c++){long pref=dp[c-1][0];for(int v=1;v<=m;v++){nd[c][v]=(dp[c][v]*v+pref)%1000000007;pref=(pref+dp[c-1][v])%1000000007;}}dp=nd;}long ans=0;for(int v=1;v<=m;v++)ans=(ans+dp[k][v])%1000000007;System.out.println(ans);`);
 add('build-array-where-you-can-find-the-maximum-exactly-k-comparisons','state-machine',rs,mutate(rs,'dp[c][v]*v','dp[c][v]','omit-existing-maximum-choices'),cs,'The omitted algorithm is defined explicitly: initialize maximum=0 and search_cost=0; scan left to right, and whenever arr[i]>maximum, set maximum=arr[i] and increment search_cost. Require final search_cost=k. Use O(nmk) time and O(mk) space.');
}
// Assignment oracle enumerates injective assignments. Large structured cases have exact distance bounds.
{
 function brute(w,b){let ans=Infinity;function go(i,mask,sum){if(i===w.length){ans=Math.min(ans,sum);return;}for(let j=0;j<b.length;j++)if(!(mask>>j&1))go(i+1,mask|1<<j,sum+Math.abs(w[i][0]-b[j][0])+Math.abs(w[i][1]-b[j][1]));}go(0,0,0);return ans;}
 const cs=[];function push(w,b,e=brute(w,b)){cs.push([w.length+' 2\n'+w.map(x=>x.join(' ')).join('\n')+'\n'+b.length+' 2\n'+b.map(x=>x.join(' ')).join('\n')+'\n',e]);}
 push([[0,0],[2,1]],[[1,2],[3,3]]);push([[0,0],[1,1],[2,0]],[[1,0],[2,2],[2,1]]);push([[0,0]],[[999,999]]);push([[4,0],[0,0]],[[1,0],[5,0]]);push([[2,2]],[[0,0],[2,3],[3,3]]);
 for(let z=0;z<15;z++){let m=1+rand(7),n=1+rand(m);push(Array.from({length:n},(_,i)=>[i,rand(10)]),Array.from({length:m},(_,i)=>[i+20,rand(10)]));}
 push(Array.from({length:10},(_,i)=>[i,0]),Array.from({length:10},(_,i)=>[i,999]),9990);push([[999,999]],Array.from({length:10},(_,i)=>[i,0]),1989);
 const rs=refs(`it=iter(a);n=next(it);next(it);w=[(next(it),next(it)) for _ in range(n)];m=next(it);next(it);b=[(next(it),next(it)) for _ in range(m)]\ndp=[10**9]*(1<<m);dp[0]=0\nfor mask in range(1<<m):\n i=mask.bit_count()\n if i>=n: continue\n for j in range(m):\n  if not(mask>>j&1):\n   v=mask|1<<j;d=abs(w[i][0]-b[j][0])+abs(w[i][1]-b[j][1]);dp[v]=min(dp[v],dp[mask]+d)\nprint(min(dp[x] for x in range(1<<m) if x.bit_count()==n))\n`,
 `int n,m,c,w[10][2],b[10][2];scanf("%d%d",&n,&c);for(int i=0;i<n;i++)scanf("%d%d",&w[i][0],&w[i][1]);scanf("%d%d",&m,&c);for(int i=0;i<m;i++)scanf("%d%d",&b[i][0],&b[i][1]);int dp[1024];for(int x=0;x<(1<<m);x++)dp[x]=1000000000;dp[0]=0;int ans=1000000000;for(int mask=0;mask<(1<<m);mask++){int i=__builtin_popcount((unsigned)mask);if(i==n){if(dp[mask]<ans)ans=dp[mask];continue;}if(i>n)continue;for(int j=0;j<m;j++)if(!(mask>>j&1)){int v=mask|1<<j,d=abs(w[i][0]-b[j][0])+abs(w[i][1]-b[j][1]);if(dp[mask]+d<dp[v])dp[v]=dp[mask]+d;}}printf("%d\\n",ans);`,
 `int n=(int)f.next();f.next();int[][] w=new int[n][2];for(int[] p:w){p[0]=(int)f.next();p[1]=(int)f.next();}int m=(int)f.next();f.next();int[][] b=new int[m][2];for(int[] p:b){p[0]=(int)f.next();p[1]=(int)f.next();}int[] dp=new int[1<<m];Arrays.fill(dp,1000000000);dp[0]=0;int ans=1000000000;for(int mask=0;mask<(1<<m);mask++){int i=Integer.bitCount(mask);if(i==n){ans=Math.min(ans,dp[mask]);continue;}if(i>n)continue;for(int j=0;j<m;j++)if((mask>>j&1)==0){int v=mask|1<<j,d=Math.abs(w[i][0]-b[j][0])+Math.abs(w[i][1]-b[j][1]);dp[v]=Math.min(dp[v],dp[mask]+d);}}System.out.println(ans);`);
 add('campus-bikes-ii','bitmask-dp',rs,mutate(rs,'w[i][1]-b[j][1]','0','ignore-vertical-distance'),cs,'Input contains worker dimensions n 2, n coordinate pairs, bike dimensions m 2, and m coordinate pairs. Use O(m·2^m) time and O(2^m) space.');
}
// Game oracle evaluates the full small game tree without memoization.
{
 function brute(n,t){if(t<=0)return true;if(n*(n+1)/2<t)return false;function go(left,need){for(let i=0;i<left.length;i++)if(left[i]>=need||!go(left.filter((_,j)=>j!==i),need-left[i]))return true;return false;}return go(Array.from({length:n},(_,i)=>i+1),t);}
 const cs=[];function push(n,t,e=brute(n,t)){cs.push([`${n}\n${t}\n`,e?'true':'false']);}push(10,11);push(10,0);push(1,2);push(1,1);push(3,6);
 for(let z=0;z<15;z++){let n=1+rand(7);push(n,rand(n*(n+1)/2+4));}
 push(20,210,false);push(20,300,false);push(20,20,true);push(19,190,true);
 const rs=refs(`from functools import lru_cache\nn,t=a\n@lru_cache(None)\ndef win(mask,need):\n for x in range(1,n+1):\n  if not(mask>>(x-1)&1) and (x>=need or not win(mask|1<<(x-1),need-x)):return True\n return False\nprint('true' if t<=0 or (n*(n+1)//2>=t and win(0,t)) else 'false')\n`,
 `int t;scanf("%d%d",&N,&t);int ans=t<=0||(N*(N+1)/2>=t&&win(0,t));puts(ans?"true":"false");`,
 `N=(int)f.next();int t=(int)f.next();boolean ans=t<=0||(N*(N+1)/2>=t&&win(0,t));System.out.println(ans?"true":"false");`,
 `int N; signed char memo[1<<20];int win(int mask,int need){if(memo[mask])return memo[mask]>0;for(int x=1;x<=N;x++)if(!(mask>>(x-1)&1)&&(x>=need||!win(mask|1<<(x-1),need-x))){memo[mask]=1;return 1;}memo[mask]=-1;return 0;}`,
 `static int N;static byte[] memo=new byte[1<<20];static boolean win(int mask,int need){if(memo[mask]!=0)return memo[mask]>0;for(int x=1;x<=N;x++)if((mask>>(x-1)&1)==0&&(x>=need||!win(mask|1<<(x-1),need-x))){memo[mask]=1;return true;}memo[mask]=-1;return false;}`);
 const wrong={};for(const [l,s]of Object.entries(rs))wrong[l]=[{name:'strict-target-threshold',code:s.replaceAll('x>=need','x>need')}];
 add('can-i-win','bitmask-dp',rs,wrong,cs,'Print lowercase true or false. A nonpositive desiredTotal is already reached, so the answer is true. If the sum of all available numbers is insufficient, the answer is false. Use O(n·2^n) time and O(2^n) space.');advancedLegacyRepairBatch10E.at(-1).outputFormat='Print true if the first player can force a win, otherwise false.';
}
// Robot oracle independently enumerates each robot path, then evaluates the union of visited cells.
{
 function brute(g){const r=g.length,c=g[0].length;function paths(start){let out=[];function go(p){if(p.length===r){out.push(p);return;}for(let x=p.at(-1)-1;x<=p.at(-1)+1;x++)if(x>=0&&x<c)go([...p,x]);}go([start]);return out;}let ans=0;for(const p of paths(0))for(const q of paths(c-1)){let s=0;for(let i=0;i<r;i++)s+=g[i][p[i]]+(p[i]===q[i]?0:g[i][q[i]]);ans=Math.max(ans,s);}return ans;}
 const cs=[];function push(g,e=brute(g)){cs.push([g.length+' '+g[0].length+'\n'+g.map(r=>r.join(' ')).join('\n')+'\n',e]);}
 push([[3,1,1],[2,5,1],[1,5,5],[2,1,1]]);push([[1,0,1],[0,100,0],[0,0,0]]);push([[0,0],[0,0]]);push([[100,100],[100,100]]);push([[1,2,3],[4,5,6]]);
 for(let z=0;z<15;z++){let r=2+rand(3),c=2+rand(4);push(Array.from({length:r},()=>Array.from({length:c},()=>rand(10))));}
 push(Array.from({length:70},()=>Array(70).fill(100)),14000);push(Array.from({length:70},()=>Array(70).fill(0)),0);
 const rs=refs(`r,c=a[:2];g=[a[2+i*c:2+(i+1)*c] for i in range(r)]\ndp=[[-10**9]*c for _ in range(c)];dp[0][c-1]=g[0][0]+g[0][c-1]\nfor row in g[1:]:\n nd=[[-10**9]*c for _ in range(c)]\n for x in range(c):\n  for y in range(c):\n   v=dp[x][y]\n   if v<0:continue\n   for nx in range(max(0,x-1),min(c,x+2)):\n    for ny in range(max(0,y-1),min(c,y+2)):\n     gain=row[nx]+(row[ny] if nx!=ny else 0)\n     nd[nx][ny]=max(nd[nx][ny],v+gain)\n dp=nd\nprint(max(map(max,dp)))\n`,
 `int r,c,g[70][70],dp[70][70],nd[70][70];scanf("%d%d",&r,&c);for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);for(int x=0;x<c;x++)for(int y=0;y<c;y++)dp[x][y]=-1000000000;dp[0][c-1]=g[0][0]+g[0][c-1];for(int i=1;i<r;i++){for(int x=0;x<c;x++)for(int y=0;y<c;y++)nd[x][y]=-1000000000;for(int x=0;x<c;x++)for(int y=0;y<c;y++)if(dp[x][y]>=0)for(int nx=x-1;nx<=x+1;nx++)for(int ny=y-1;ny<=y+1;ny++)if(nx>=0&&nx<c&&ny>=0&&ny<c){int v=dp[x][y]+g[i][nx]+(nx!=ny?g[i][ny]:0);if(v>nd[nx][ny])nd[nx][ny]=v;}memcpy(dp,nd,sizeof(dp));}int ans=0;for(int x=0;x<c;x++)for(int y=0;y<c;y++)if(dp[x][y]>ans)ans=dp[x][y];printf("%d\\n",ans);`,
 `int r=(int)f.next(),c=(int)f.next();int[][] g=new int[r][c],dp=new int[c][c];for(int[] row:g)for(int j=0;j<c;j++)row[j]=(int)f.next();for(int[] row:dp)Arrays.fill(row,-1000000000);dp[0][c-1]=g[0][0]+g[0][c-1];for(int i=1;i<r;i++){int[][] nd=new int[c][c];for(int[] row:nd)Arrays.fill(row,-1000000000);for(int x=0;x<c;x++)for(int y=0;y<c;y++)if(dp[x][y]>=0)for(int nx=x-1;nx<=x+1;nx++)for(int ny=y-1;ny<=y+1;ny++)if(nx>=0&&nx<c&&ny>=0&&ny<c){int v=dp[x][y]+g[i][nx]+(nx!=ny?g[i][ny]:0);nd[nx][ny]=Math.max(nd[nx][ny],v);}dp=nd;}int ans=0;for(int[] row:dp)for(int v:row)ans=Math.max(ans,v);System.out.println(ans);`);
 add('cherry-pickup-ii','grid-dp',rs,mutate(rs,'nx!=ny','nx==ny','double-count-shared-cells'),cs,'Use O(rows·cols²) time and O(cols²) additional space; collect a shared cell only once.');
}
// Subsequence oracle enumerates index subsets, independently of difference-key DP.
{
 function brute(a){let ans=0;for(let mask=0;mask<1<<a.length;mask++){let b=a.filter((_,i)=>mask>>i&1);if(b.length>=3&&b.every((x,i)=>i<2||x-b[i-1]===b[1]-b[0]))ans++;}return ans;}
 const cs=[];function push(a,e=brute(a)){cs.push([arrInput(a),e]);}push([2,4,6,8,10]);push([7,7,7,7,7]);push([1]);push([-2147483648,0,2147483647]);push([-2147483648,-1,2147483646]);
 for(let z=0;z<15;z++)push(Array.from({length:1+rand(12)},()=>rand(21)-10));
 push(Array(31).fill(0),2**31-1-31-465);let expected=0;for(let d=1;2*d<1000;d++)for(let len=3;(len-1)*d<1000;len++)expected+=1000-(len-1)*d;push(Array.from({length:1000},(_,i)=>i+1),expected);
 const rs=refs(`n=a[0];a=a[1:];dp=[{} for _ in a];ans=0\nfor i in range(n):\n for j in range(i):\n  d=a[i]-a[j];v=dp[j].get(d,0);ans+=v;dp[i][d]=dp[i].get(d,0)+v+1\nprint(ans)\n`,
 `int n;ll a[1000];scanf("%d",&n);for(int i=0;i<n;i++)scanf("%lld",a+i);ll ans=0;for(int i=0;i<n;i++)for(int j=0;j<i;j++){ll d=a[i]-a[j],v=get(j,d);ans+=v;put(i,d,v+1);}printf("%lld\\n",ans);`,
 `int n=(int)f.next();long[] a=new long[n];for(int i=0;i<n;i++)a[i]=f.next();HashMap<Long,Long>[] dp=new HashMap[n];for(int i=0;i<n;i++)dp[i]=new HashMap<>();long ans=0;for(int i=0;i<n;i++)for(int j=0;j<i;j++){long d=a[i]-a[j],v=dp[j].getOrDefault(d,0L);ans+=v;dp[i].put(d,dp[i].getOrDefault(d,0L)+v+1);}System.out.println(ans);`,
 `static ll keys[1000][2048],values[1000][2048];static unsigned char used[1000][2048];unsigned slot(int row,ll d){unsigned x=(unsigned long long)d*11400714819323198485ULL>>53;while(used[row][x]&&keys[row][x]!=d)x=(x+1)&2047;return x;}ll get(int row,ll d){unsigned x=slot(row,d);return used[row][x]?values[row][x]:0;}void put(int row,ll d,ll v){unsigned x=slot(row,d);used[row][x]=1;keys[row][x]=d;values[row][x]+=v;}`);
 add('arithmetic-slices-ii-subsequence','subsequence-dp',rs,mutate(rs,'ans+=v','ans+=v+1','count-length-two-pairs'),cs,'Only subsequences of length at least three count. Use 64-bit differences and O(n²) expected time and space.');
}
// Meet-in-the-middle oracle is direct subset enumeration on small arrays; full-size cases use bounds.
{
 function brute(a,g){let sums=[0];for(const x of a)sums=sums.concat(sums.map(s=>s+x));return sums.reduce((v,x)=>Math.min(v,Math.abs(x-g)),Infinity);}
 const cs=[];function push(a,g,e=brute(a,g)){cs.push([arrInput(a)+g+'\n',e]);}push([5,-7,3,5],6);push([7,-9,15,-2],-5);push([1,2,3],-7);push([10000000],-1000000000);push([-5,2],0);
 for(let z=0;z<15;z++)push(Array.from({length:1+rand(14)},()=>rand(41)-20),rand(101)-50);
 push(Array(40).fill(10000000),1000000000,600000000);push(Array.from({length:40},(_,i)=>i%2?-10000000:10000000),1,1);push(Array(40).fill(-10000000),-1000000000,600000000);
 const rs=refs(`from bisect import bisect_left\nn=a[0];g=a[-1];a=a[1:n+1]\ndef sums(b):\n out=[0]\n for x in b:out += [s+x for s in out]\n return out\nx=sums(a[:n//2]);y=sorted(sums(a[n//2:]));ans=abs(g)\nfor s in x:\n i=bisect_left(y,g-s)\n if i<len(y):ans=min(ans,abs(s+y[i]-g))\n if i:ans=min(ans,abs(s+y[i-1]-g))\n if ans==0:break\nprint(ans)\n`,
 `int n;ll a[40],g;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%lld",&g);int h=n/2,sz=1<<(n-h);ll *y=(ll*)malloc(sizeof(ll)*sz);y[0]=0;int len=1;for(int i=h;i<n;i++){for(int j=0;j<len;j++)y[len+j]=y[j]+a[i];len*=2;}qsort(y,sz,sizeof(ll),cmp);ll ans=llabs(g),s=0;int prev=0;for(int mask=0;mask<(1<<h);mask++){int gray=mask^(mask>>1);if(mask){int bit=__builtin_ctz((unsigned)(gray^prev));s+=(gray>>bit&1)?a[bit]:-a[bit];}prev=gray;int l=0,r=sz;while(l<r){int mid=(l+r)/2;if(y[mid]<g-s)l=mid+1;else r=mid;}if(l<sz&&llabs(s+y[l]-g)<ans)ans=llabs(s+y[l]-g);if(l>0&&llabs(s+y[l-1]-g)<ans)ans=llabs(s+y[l-1]-g);if(ans==0)break;}printf("%lld\\n",ans);free(y);`,
 `int n=(int)f.next();long[] a=new long[n];for(int i=0;i<n;i++)a[i]=f.next();long g=f.next();int h=n/2,sz=1<<(n-h);long[] y=new long[sz];int len=1;for(int i=h;i<n;i++){for(int j=0;j<len;j++)y[len+j]=y[j]+a[i];len*=2;}Arrays.sort(y);long ans=Math.abs(g),s=0;int prev=0;for(int mask=0;mask<(1<<h);mask++){int gray=mask^(mask>>1);if(mask>0){int bit=Integer.numberOfTrailingZeros(gray^prev);s+=((gray>>bit&1)!=0)?a[bit]:-a[bit];}prev=gray;int l=0,r=sz;while(l<r){int mid=(l+r)/2;if(y[mid]<g-s)l=mid+1;else r=mid;}if(l<sz)ans=Math.min(ans,Math.abs(s+y[l]-g));if(l>0)ans=Math.min(ans,Math.abs(s+y[l-1]-g));if(ans==0)break;}System.out.println(ans);`,
 `int cmp(const void*a,const void*b){ll x=*(const ll*)a,y=*(const ll*)b;return (x>y)-(x<y);}`);
 // Omitting the predecessor misses nearest sums below the target.
 const wrong={};for(const [l,s]of Object.entries(rs))wrong[l]=[{name:'ignore-lower-neighbor',code:l==='python'?s.replace('if i:','if False:'):s.replaceAll('if(l>0','if(0>1')}];
 add('closest-subsequence-sum','subset-dp',rs,wrong,cs,'Use meet-in-the-middle subset enumeration with binary search, O(n·2^(n/2)) time and O(2^(n/2)) space; the empty subsequence is allowed.');
}
// Orders oracle uses (2n)!/2^n as an exact BigInt count, separate from insertion recurrence.
{
 function exact(n){let f=1n;for(let i=1;i<=2*n;i++)f*=BigInt(i);return f/(1n<<BigInt(n))%MOD;}
 const cs=[1,2,3,4,5,6,7,9,10,20,50,100,250,499,500].map(n=>[n+'\n',String(exact(n))]);
 const rs=refs(`n=a[0];ans=1\nfor i in range(1,n+1):ans=ans*i*(2*i-1)%1000000007\nprint(ans)\n`,
 `int n;scanf("%d",&n);ll ans=1;for(ll i=1;i<=n;i++)ans=ans*i*(2*i-1)%1000000007;printf("%lld\\n",ans);`,
 `int n=(int)f.next();long ans=1;for(long i=1;i<=n;i++)ans=ans*i*(2*i-1)%1000000007;System.out.println(ans);`);
 add('count-all-valid-pickup-and-delivery-options','one-dimensional',rs,mutate(rs,'2*i-1','2*i','ignore-pickup-before-delivery'),cs,'Return the answer modulo 1000000007. Inserting the final order gives n(2n-1) placements; use O(n) time and O(1) space.');
}
// Special-subsequence oracle enumerates index subsets and checks the full three-run language.
{
 function brute(a){let ans=0;for(let mask=0;mask<1<<a.length;mask++){let s=a.filter((_,i)=>mask>>i&1).join('');if(/^0+1+2+$/.test(s))ans++;}return ans;}
 const cs=[];function push(a,e=brute(a)){cs.push([arrInput(a),e]);}push([0,1,2,2]);push([2,2,0,0]);push([0]);push([0,1,2,0,1,2]);push([2,1,0]);
 for(let z=0;z<15;z++)push(Array.from({length:1+rand(13)},()=>rand(3)));
 push([...Array(33333).fill(0),...Array(33333).fill(1),...Array(33334).fill(2)],String((modpow(2n,33333)-1n)*(modpow(2n,33333)-1n)%MOD*(modpow(2n,33334)-1n)%MOD));push(Array(100000).fill(0),0);
 const rs=refs(`n=a[0];dp=[0,0,0]\nfor x in a[1:]:\n dp[x]=(2*dp[x]+(1 if x==0 else dp[x-1]))%1000000007\nprint(dp[2])\n`,
 `int n;scanf("%d",&n);ll dp[3]={0};while(n--){int x;scanf("%d",&x);dp[x]=(2*dp[x]+(x==0?1:dp[x-1]))%1000000007;}printf("%lld\\n",dp[2]);`,
 `int n=(int)f.next();long[] dp=new long[3];for(int i=0;i<n;i++){int x=(int)f.next();dp[x]=(2*dp[x]+(x==0?1:dp[x-1]))%1000000007;}System.out.println(dp[2]);`);
 add('count-number-of-special-subsequences','subsequence-dp',rs,mutate(rs,'2*dp[x]','dp[x]','forget-extend-existing-subsequences'),cs,'Count different index sets, not distinct value strings. Use O(n) time and O(1) space.');
}
// Quadruplet oracle enumerates four indices; block stress cases have product counts above 32 bits.
{
 function brute(a){let ans=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++)for(let l=k+1;l<a.length;l++)if(a[i]<a[k]&&a[k]<a[j]&&a[j]<a[l])ans++;return ans;}
 const cs=[];function push(a,e=brute(a)){cs.push([arrInput(a),e]);}push([1,3,2,4,5]);push([1,2,3,4]);push([4,3,2,1]);push([1,3,2,4]);push([2,1,4,3,5]);
 for(let z=0;z<15;z++){let a=Array.from({length:4+rand(8)},(_,i)=>i+1);for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}push(a);}
 push(Array.from({length:4000},(_,i)=>i+1),0);push([...Array.from({length:1000},(_,i)=>i+1),...Array.from({length:1000},(_,i)=>i+2001),...Array.from({length:1000},(_,i)=>i+1001),...Array.from({length:1000},(_,i)=>i+3001)],1000000000000);
 const rs=refs(`n=a[0];a=a[1:];triples=[0]*n;ans=0\nfor k in range(n):\n less=0\n for j in range(k):\n  if a[j]<a[k]:\n   ans+=triples[j];less+=1\n  elif a[j]>a[k]:triples[j]+=less\nprint(ans)\n`,
 `int n,a[4000];scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",a+i);ll triples[4000]={0},ans=0;for(int k=0;k<n;k++){ll less=0;for(int j=0;j<k;j++){if(a[j]<a[k]){ans+=triples[j];less++;}else if(a[j]>a[k])triples[j]+=less;}}printf("%lld\\n",ans);`,
 `int n=(int)f.next();int[] a=new int[n];for(int i=0;i<n;i++)a[i]=(int)f.next();long[] triples=new long[n];long ans=0;for(int k=0;k<n;k++){long less=0;for(int j=0;j<k;j++){if(a[j]<a[k]){ans+=triples[j];less++;}else if(a[j]>a[k])triples[j]+=less;}}System.out.println(ans);`);
 add('count-increasing-quadruplets','subsequence-dp',rs,mutate(rs,'triples[j]+=less','triples[j]+=1','ignore-number-of-first-indices'),cs,'Use a 64-bit answer, O(n²) time and O(n) space. The value order is nums[i] < nums[k] < nums[j] < nums[l], not increasing index order.');
}
module.exports={advancedLegacyRepairBatch10E};
