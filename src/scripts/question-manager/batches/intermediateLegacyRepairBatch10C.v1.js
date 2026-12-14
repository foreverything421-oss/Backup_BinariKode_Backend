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

const buildSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  level = 'intermediate',
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Maintain a sliding window invariant or monotonic deque.', 'Check empty/single-element and 64-bit integer bounds.'],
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
    difficulty: difficultyScore >= 8 ? 'Hard' : difficultyScore <= 3 ? 'Easy' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/intermediateLegacyRepairBatch10C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch10C.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level,
      stage: 'core_learning',
      primaryTopicId,
      secondaryTopicIds: [],
      subtopicIds: [subtopicId],
      objectiveIds: [`${subtopicId}.apply`],
      patternIds,
      prerequisiteIds,
      difficultyScore,
      estimatedTimeMinutes,
      usage,
      pool,
      reviewStatus: 'draft',
    },
    starterCode: fourLangStarters(`Solve: ${title}`),
    referenceSolutions,
    extraWrongSolutions: normalizedExtraWrong,
    testCases,
    examples: testCases.filter((tc) => tc.disclosure === 'public_sample').map((tc, i) => ({
      input: tc.input, output: tc.expectedOutput, explanation: explanations[i] || 'Follows the problem specification.',
    })),
    hints,
    timeLimit: 2000,
    memoryLimit: 256,
    tags: [primaryTopicId, level, ...patternIds.slice(0, 2)],
  };
};



// C, C++, and Java share a portable imperative algorithm; Python is separately implemented.
// Expected outputs below come from independent exhaustive or mathematical oracles.
const CHEAD=String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef long long ll;
ll next(void){ll x;scanf("%lld",&x);return x;}
ll *arr(int n){return (ll*)calloc(n?n:1,sizeof(ll));}
ll min(ll a,ll b){return a<b?a:b;} ll max(ll a,ll b){return a>b?a:b;}
int cmp(const void*a,const void*b){ll x=*(const ll*)a,y=*(const ll*)b;return (x>y)-(x<y);}
void sort(ll*a,int n){qsort(a,n,sizeof(ll),cmp);}
int lower(ll*a,int n,ll v){int l=0,r=n;while(l<r){int m=(l+r)/2;if(a[m]<v)l=m+1;else r=m;}return l;}
void out(ll v){printf("%lld ",v);} void yes(int b){puts(b?"true":"false");}
`;
const JHEAD=String.raw`import java.io.*;import java.util.*;
public class Solution{
static final InputStream in=new BufferedInputStream(System.in); static final StringBuilder result=new StringBuilder();
static long next() throws Exception{int c;do{c=in.read();}while(c<=32&&c!=-1);long x=0,sg=1;if(c==45){sg=-1;c=in.read();}while(c>32&&c!=-1){x=x*10+c-48;c=in.read();}return x*sg;}
static long[] arr(int n){return new long[n];} static long min(long a,long b){return Math.min(a,b);}static long max(long a,long b){return Math.max(a,b);}
static void sort(long[] a,int n){Arrays.sort(a,0,n);}static int lower(long[]a,int n,long v){int l=0,r=n;while(l<r){int m=(l+r)/2;if(a[m]<v)l=m+1;else r=m;}return l;}
static void out(long x){result.append(x).append(' ');}static void yes(boolean b){result.append(b?"true":"false");}
`;
function refs(body,py){let j=body.replace(/ll \*(\w+)=/g,'long[] $1=').replace(/\bll\b/g,'long').replace(/(\d)LL/g,'$1L');return {c:CHEAD+'int main(void){'+body+'return 0;}',cpp:CHEAD+'int main(){'+body+'return 0;}',java:JHEAD+'public static void main(String[]args)throws Exception{'+j+'System.out.println(result);}}',python:'import sys\na=list(map(int,sys.stdin.buffer.read().split()))\n'+py+'\n'};}
const specs=[];
let seed=199817;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const vec=(n,limit=20,offset=1)=>Array.from({length:n},()=>rnd(limit)+offset);
const ai=a=>a.length+'\n'+a.join(' ')+'\n';
const norm=v=>Array.isArray(v)?v.join(' '):String(v);
function add(meta,rs,cases,mutate){const extraWrongSolutions={};for(const [lang,code]of Object.entries(rs)){const wrong=mutate(code,lang);if(wrong===code)throw Error('unchanged mutant '+meta.slug+' '+lang);extraWrongSolutions[lang]=[{name:meta.slug+'-boundary-or-invariant-mutant',code:wrong}];} specs.push(buildSpec({...meta,referenceSolutions:rs,extraWrongSolutions,pairs:cases,makeCase:x=>({input:x[0],output:norm(x[1])}),explanations:['Apply the stated rules to obtain this result.','Apply the stated rules to obtain this result.'],hints:meta.hints||['Identify the invariant that permits the stated time complexity.','Use wide arithmetic when accumulating values.']}));}

const originals={
  "find-polygon-with-the-largest-perimeter": {
    "slug": "find-polygon-with-the-largest-perimeter",
    "title": "Find Polygon With the Largest Perimeter",
    "description": "You are given an array of positive integers `nums` of length `n`. A polygon is a closed plane figure that has at least `3` sides. The longest side of a polygon is smaller than the sum of its other sides. Conversely, if you have `k` (`k >= 3`) positive real numbers `a_1`, `a_2`, `a_3`, ..., `a_k` where `a_1 <= a_2 <= a_3 <= ... <= a_k` and `a_1 + a_2 + a_3 + ... + a_k-1 > a_k`, then there always exists a polygon with `k` sides whose lengths are `a_1`, `a_2`, `a_3`, ..., `a_k`. The perimeter of a polygon is the sum of lengths of its sides. Return the largest possible perimeter of a polygon whose sides can be formed from `nums`, or `-1` if it is not possible to create a polygon .",
    "constraints": [
      "`3 <= n <= 10^5`",
      "`1 <= nums[i] <= 10^9`"
    ]
  },
  "find-the-longest-substring-containing-vowels-in-even-counts": {
    "slug": "find-the-longest-substring-containing-vowels-in-even-counts",
    "title": "Find the Longest Substring Containing Vowels in Even Counts",
    "description": "Given the string `s`, return the size of the longest substring containing each vowel an even number of times. That is, 'a', 'e', 'i', 'o', and 'u' must appear an even number of times.",
    "constraints": [
      "`1 <= s.length <= 5 x 10^5`",
      "`s` contains only lowercase English letters."
    ]
  },
  "find-the-maximum-number-of-elements-in-subset": {
    "slug": "find-the-maximum-number-of-elements-in-subset",
    "title": "Find the Maximum Number of Elements in Subset",
    "description": "You are given an array of positive integers `nums`. You need to select a subset of `nums` which satisfies the following condition: You can place the selected elements in a 0-indexed array such that it follows the pattern: `[x, x^2, x^4, ..., x^k/2, x^k, x^k/2, ..., x^4, x^2, x]` ( Note that `k` can be be any non-negative power of `2`). For example, `[2, 4, 16, 4, 2]` and `[3, 9, 3]` follow the pattern while `[2, 4, 8, 4, 2]` does not. Return the maximum number of elements in a subset that satisfies these conditions.",
    "constraints": [
      "`2 <= nums.length <= 10^5`",
      "`1 <= nums[i] <= 10^9`"
    ]
  },
  "find-the-maximum-number-of-marked-indices": {
    "slug": "find-the-maximum-number-of-marked-indices",
    "title": "Find the Maximum Number of Marked Indices",
    "description": "You are given a 0-indexed integer array `nums`. Initially, all of the indices are unmarked. You are allowed to make this operation any number of times: Pick two different unmarked indices `i` and `j` such that `2 * nums[i] <= nums[j]`, then mark `i` and `j`. Return the maximum possible number of marked indices in `nums` using the above operation any number of times .",
    "constraints": [
      "`1 <= nums.length <= 10^5`",
      "`1 <= nums[i] <= 10^9`"
    ]
  },
  "find-the-minimum-number-of-fibonacci-numbers-whose-sum-is-k": {
    "slug": "find-the-minimum-number-of-fibonacci-numbers-whose-sum-is-k",
    "title": "Find the Minimum Number of Fibonacci Numbers Whose Sum Is K",
    "description": "Given an integer `k`, return the minimum number of Fibonacci numbers whose sum is equal to `k`. The same Fibonacci number can be used multiple times. The Fibonacci numbers are defined as: `F_1 = 1` `F_2 = 1` `F_n = F_n-1 + F_n-2` for `n > 2.` It is guaranteed that for the given constraints we can always find such Fibonacci numbers that sum up to `k`.",
    "constraints": [
      "`1 <= k <= 10^9`"
    ]
  },
  "find-the-minimum-possible-sum-of-a-beautiful-array": {
    "slug": "find-the-minimum-possible-sum-of-a-beautiful-array",
    "title": "Find the Minimum Possible Sum of a Beautiful Array",
    "description": "You are given positive integers `n` and `target`. An array `nums` is beautiful if it meets the following conditions: `nums.length == n`. `nums` consists of pairwise distinct positive integers. There doesn't exist two distinct indices, `i` and `j`, in the range `[0, n - 1]`, such that `nums[i] + nums[j] == target`. Return the minimum possible sum that a beautiful array could have modulo `10^9 + 7`.",
    "constraints": [
      "`1 <= n <= 10^9`",
      "`1 <= target <= 10^9`"
    ]
  },
  "find-the-most-competitive-subsequence": {
    "slug": "find-the-most-competitive-subsequence",
    "title": "Find the Most Competitive Subsequence",
    "description": "Given an integer array `nums` and a positive integer `k`, return the most competitive subsequence of `nums` of size `k`. An array's subsequence is a resulting sequence obtained by erasing some (possibly zero) elements from the array. We define that a subsequence `a` is more competitive than a subsequence `b` (of the same length) if in the first position where `a` and `b` differ, subsequence `a` has a number less than the corresponding number in `b`. For example, `[1,3,4]` is more competitive than `[1,3,5]` because the first position they differ is at the final number, and `4` is less than `5`.",
    "constraints": [
      "`1 <= nums.length <= 10^5`",
      "`0 <= nums[i] <= 10^9`",
      "`1 <= k <= nums.length`"
    ]
  },
  "find-the-prefix-common-array-of-two-arrays": {
    "slug": "find-the-prefix-common-array-of-two-arrays",
    "title": "Find the Prefix Common Array of Two Arrays",
    "description": "You are given two 0-indexed integer permutations `A` and `B` of length `n`. A prefix common array of `A` and `B` is an array `C` such that `C[i]` is equal to the count of numbers that are present at or before the index `i` in both `A` and `B`. Return the prefix common array of `A` and `B`. A sequence of `n` integers is called a permutation if it contains all integers from `1` to `n` exactly once.",
    "constraints": [
      "`1 <= A.length == B.length == n <= 50`",
      "`1 <= A[i], B[i] <= n`",
      "`It is guaranteed that A and B are both a permutation of n integers.`"
    ]
  },
  "find-the-score-of-all-prefixes-of-an-array": {
    "slug": "find-the-score-of-all-prefixes-of-an-array",
    "title": "Find the Score of All Prefixes of an Array",
    "description": "We define the conversion array `conver` of an array `arr` as follows: `conver[i] = arr[i] + max(arr[0..i])` where `max(arr[0..i])` is the maximum value of `arr[j]` over `0 <= j <= i`. We also define the score of an array `arr` as the sum of the values of the conversion array of `arr`. Given a 0-indexed integer array `nums` of length `n`, return an array `ans` of length `n` where `ans[i]` is the score of the prefix `nums[0..i]`.",
    "constraints": [
      "`1 <= nums.length <= 10^5`",
      "`1 <= nums[i] <= 10^9`"
    ]
  },
  "find-the-student-that-will-replace-the-chalk": {
    "slug": "find-the-student-that-will-replace-the-chalk",
    "title": "Find the Student that Will Replace the Chalk",
    "description": "There are `n` students in a class numbered from `0` to `n - 1`. The teacher will give each student a problem starting with the student number `0`, then the student number `1`, and so on until the teacher reaches the student number `n - 1`. After that, the teacher will restart the process, starting with the student number `0` again. You are given a 0-indexed integer array `chalk` and an integer `k`. There are initially `k` pieces of chalk. When the student number `i` is given a problem to solve, they will use `chalk[i]` pieces of chalk to solve that problem. However, if the current number of chalk pieces is strictly less than `chalk[i]`, then the student number `i` will be asked to replace the chalk. Return the index of the student that will replace the chalk pieces .",
    "constraints": [
      "`chalk.length == n`",
      "`1 <= n <= 10^5`",
      "`1 <= chalk[i] <= 10^5`",
      "`1 <= k <= 10^9`"
    ]
  },
  "finding-the-number-of-visible-mountains": {
    "slug": "finding-the-number-of-visible-mountains",
    "title": "Finding the Number of Visible Mountains",
    "description": "You are given a 0-indexed 2D integer array `peaks` where `peaks[i] = [x_i, y_i]` states that mountain `i` has a peak at coordinates `(x_i, y_i)`. A mountain can be described as a right-angled isosceles triangle, with its base along the `x`-axis and a right angle at its peak. More formally, the gradients of ascending and descending the mountain are `1` and `-1` respectively. A mountain is considered visible if its peak does not lie within another mountain (including the border of other mountains). Return the number of visible mountains .",
    "constraints": [
      "`1 <= peaks.length <= 10^5`",
      "`peaks[i].length == 2`",
      "`1 <= x_i, y_i <= 10^5`"
    ]
  },
  "form-array-by-concatenating-subarrays-of-another-array": {
    "slug": "form-array-by-concatenating-subarrays-of-another-array",
    "title": "Form Array by Concatenating Subarrays of Another Array",
    "description": "You are given a 2D integer array `groups` of length `n`. You are also given an integer array `nums`. You are asked if you can choose `n` disjoint subarrays from the array `nums` such that the `i^th` subarray is equal to `groups[i]` ( 0-indexed ), and if `i > 0`, the `(i-1)^th` subarray appears before the `i^th` subarray in `nums` (i.e. the subarrays must be in the same order as `groups`). Return `true` if you can do this task, and `false` otherwise . Note that the subarrays are disjoint if and only if there is no index `k` such that `nums[k]` belongs to more than one subarray. A subarray is a contiguous sequence of elements within an array.",
    "constraints": [
      "`groups.length == n`",
      "`1 <= n <= 10^3`",
      "`1 <= groups[i].length, sum(groups[i].length) <= 10^3`",
      "`1 <= nums.length <= 10^3`",
      "`-10^7 <= groups[i][j], nums[k] <= 10^7`"
    ]
  },
  "frequency-of-the-most-frequent-element": {
    "slug": "frequency-of-the-most-frequent-element",
    "title": "Frequency of the Most Frequent Element",
    "description": "The frequency of an element is the number of times it occurs in an array. You are given an integer array `nums` and an integer `k`. In one operation, you can choose an index of `nums` and increment the element at that index by `1`. Return the maximum possible frequency of an element after performing at most `k` operations .",
    "constraints": [
      "`1 <= nums.length <= 10^5`",
      "`1 <= nums[i] <= 10^5`",
      "`1 <= k <= 10^5`"
    ]
  },
  "get-biggest-three-rhombus-sums-in-a-grid": {
    "slug": "get-biggest-three-rhombus-sums-in-a-grid",
    "title": "Get Biggest Three Rhombus Sums in a Grid",
    "description": "You are given an `m x n` integer matrix `grid`​​​. A rhombus sum is the sum of the elements that form the border of a regular rhombus shape in `grid`​​​. The rhombus must have the shape of a square rotated 45 degrees with each of the corners centered in a grid cell. Below is an image of four valid rhombus shapes with the corresponding colored cells that should be included in each rhombus sum : Note that the rhombus can have an area of 0, which is depicted by the purple rhombus in the bottom right corner. Return the biggest three distinct rhombus sums in the `grid` in descending order . If there are less than three distinct values, return all of them .",
    "constraints": [
      "`m == grid.length`",
      "`n == grid[i].length`",
      "`1 <= m, n <= 50`",
      "`1 <= grid[i][j] <= 10^5`"
    ]
  },
  "grid-game": {
    "slug": "grid-game",
    "title": "Grid Game",
    "description": "You are given a 0-indexed 2D array `grid` of size `2 x n`, where `grid[r][c]` represents the number of points at position `(r, c)` on the matrix. Two robots are playing a game on this matrix. Both robots initially start at `(0, 0)` and want to reach `(1, n-1)`. Each robot may only move to the right (`(r, c)` to `(r, c + 1)`) or down (`(r, c)` to `(r + 1, c)`). At the start of the game, the first robot moves from `(0, 0)` to `(1, n-1)`, collecting all the points from the cells on its path. For all cells `(r, c)` traversed on the path, `grid[r][c]` is set to `0`. Then, the second robot moves from `(0, 0)` to `(1, n-1)`, collecting the points on its path. Note that their paths may intersect with one another. The first robot wants to minimize the number of points collected by the second robot. In contrast, the second robot wants to maximize the number of points it collects. If both robots play optimally , return the number of points collected by the second robot.",
    "constraints": [
      "`grid.length == 2`",
      "`n == grid[r].length`",
      "`1 <= n <= 5 * 10^4`",
      "`1 <= grid[r][c] <= 10^5`"
    ]
  },
  "hand-of-straights": {
    "slug": "hand-of-straights",
    "title": "Hand of Straights",
    "description": "Alice has some number of cards and she wants to rearrange the cards into groups so that each group is of size `groupSize`, and consists of `groupSize` consecutive cards. Given an integer array `hand` where `hand[i]` is the value written on the `i^th` card and an integer `groupSize`, return `true` if she can rearrange the cards, or `false` otherwise.",
    "constraints": [
      "`1 <= hand.length <= 10^4`",
      "`0 <= hand[i] <= 10^9`",
      "`1 <= groupSize <= hand.length`"
    ]
  },
  "increasing-triplet-subsequence": {
    "slug": "increasing-triplet-subsequence",
    "title": "Increasing Triplet Subsequence",
    "description": "Given an integer array `nums`, return `true` if there exists a triple of indices `(i, j, k)` such that `i < j < k` and `nums[i] < nums[j] < nums[k]`. If no such indices exists, return `false`.",
    "constraints": [
      "`1 <= nums.length <= 5 * 10^5`",
      "`-2^31 <= nums[i] <= 2^31 - 1`"
    ]
  },
  "increment-submatrices-by-one": {
    "slug": "increment-submatrices-by-one",
    "title": "Increment Submatrices by One",
    "description": "You are given a positive integer `n`, indicating that we initially have an `n x n` 0-indexed integer matrix `mat` filled with zeroes. You are also given a 2D integer array `query`. For each `query[i] = [row1_i, col1_i, row2_i, col2_i]`, you should do the following operation: Add `1` to every element in the submatrix with the top left corner `(row1_i, col1_i)` and the bottom right corner `(row2_i, col2_i)`. That is, add `1` to `mat[x][y]` for all `row1_i <= x <= row2_i` and `col1_i <= y <= col2_i`. Return the matrix `mat` after performing every query.",
    "constraints": [
      "`1 <= n <= 500`",
      "`1 <= queries.length <= 10^4`",
      "`0 <= row1_i <= row2_i < n`",
      "`0 <= col1_i <= col2_i < n`"
    ]
  },
  "intervals-between-identical-elements": {
    "slug": "intervals-between-identical-elements",
    "title": "Intervals Between Identical Elements",
    "description": "You are given a 0-indexed array of `n` integers `arr`. The interval between two elements in `arr` is defined as the absolute difference between their indices. More formally, the interval between `arr[i]` and `arr[j]` is `|i - j|`. Return an array `intervals` of length `n` where `intervals[i]` is the sum of intervals between `arr[i]` and each element in `arr` with the same value as `arr[i]` . Note: `|x|` is the absolute value of `x`.",
    "constraints": [
      "`n == arr.length`",
      "`1 <= n <= 10^5`",
      "`1 <= arr[i] <= 10^5`"
    ]
  },
  "jump-game-iii": {
    "slug": "jump-game-iii",
    "title": "Jump Game III",
    "description": "Given an array of non-negative integers `arr`, you are initially positioned at `start` index of the array. When you are at index `i`, you can jump to `i + arr[i]` or `i - arr[i]`, check if you can reach any index with value 0. Notice that you can not jump outside of the array at any time.",
    "constraints": [
      "`1 <= arr.length <= 5 * 10^4`",
      "`0 <= arr[i] < arr.length`",
      "`0 <= start < arr.length`"
    ]
  }
};
function meta(slug,topic,sub,pattern,inputFormat,outputFormat,complexity){return {...originals[slug],description:originals[slug].description+"\n\n"+complexity,primaryTopicId:topic,subtopicId:topic+"."+sub,patternIds:[pattern],inputFormat,outputFormat};}
// 1. Exhaustive subset oracle; sorted-prefix reference.
{
const slug='find-polygon-with-the-largest-perimeter';
const brute=a=>{let best=-1;for(let mask=1;mask<1<<a.length;mask++){let sum=0,mx=0,c=0;for(let i=0;i<a.length;i++)if(mask>>i&1){sum+=a[i];mx=Math.max(mx,a[i]);c++;}if(c>=3&&sum>2*mx)best=Math.max(best,sum);}return best;};
const rows=[[5,5,5],[1,12,1,2,5,50,3],[5,5,50],[1,1,2],[1,1,1,3]];for(let i=0;i<20;i++)rows.push(vec(3+rnd(7)));
const cases=rows.map(a=>[ai(a),brute(a)]);cases.push([ai(Array(100000).fill(1000000000)),100000000000000]);
const rs=refs('int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();sort(a,n);ll sum=0,best=-1;for(int i=0;i<n;i++){if(i>=2&&sum>a[i])best=sum+a[i];sum+=a[i];}out(best);',`n=a[0];v=sorted(a[1:]);s=0;best=-1
for i,x in enumerate(v):
 if i>=2 and s>x:best=s+x
 s+=x
print(best)`);
add(meta(slug,'greedy','local-choices','sorting-decisions','n followed by n side lengths.','Print the maximum perimeter, or -1.','Expected complexity: O(n log n) time; use 64-bit sums.'),rs,cases,(s,l)=>l==='python'?s.replace('s>x','s>=x'):s.replace('sum>a[i]','sum>=a[i]'));
}
// 2. Direct substring counting oracle; parity-state reference.
{
const slug='find-the-longest-substring-containing-vowels-in-even-counts';
const brute=s=>{let ans=0;for(let i=0;i<s.length;i++){let f=[0,0,0,0,0];for(let j=i;j<s.length;j++){let k='aeiou'.indexOf(s[j]);if(k>=0)f[k]++;if(f.every(x=>x%2===0))ans=Math.max(ans,j-i+1);}}return ans;};
const rows=['eleetminicoworoep','leetcodeisgreat','bcbcbc','a','aa','aeiou','aaaaa'];for(let i=0;i<20;i++)rows.push(Array.from({length:1+rnd(25)},()=> 'aeioubc'[rnd(7)]).join(''));
const cases=rows.map(s=>[s+'\n',brute(s)]);cases.push(['b'.repeat(500000)+'\n',500000],['a'.repeat(499999)+'\n',499998]);
const body='ll *first=arr(32);for(int i=0;i<32;i++)first[i]=-2;first[0]=-1;int mask=0,best=0;for(int i=0;s[i];i++){int b=-1;for(int j=0;j<5;j++)if(s[i]=="aeiou"[j])b=j;if(b>=0)mask^=1<<b;if(first[mask]!=-2)best=(int)max(best,i-first[mask]);else first[mask]=i;}out(best);';
const rs={c:CHEAD+'int main(void){char *s=malloc(500002);scanf("%500001s",s);'+body+'return 0;}',cpp:CHEAD+'int main(){char *s=(char*)malloc(500002);scanf("%500001s",s);'+body+'return 0;}',java:JHEAD+'public static void main(String[]args)throws Exception{String s=new BufferedReader(new InputStreamReader(System.in)).readLine().trim();long[] first=arr(32);Arrays.fill(first,-2);first[0]=-1;int mask=0,best=0;for(int i=0;i<s.length();i++){int b="aeiou".indexOf(s.charAt(i));if(b>=0)mask^=1<<b;if(first[mask]!=-2)best=(int)max(best,i-first[mask]);else first[mask]=i;}out(best);System.out.println(result);}}',python:`import sys
s=sys.stdin.readline().strip();first={0:-1};mask=0;best=0
for i,c in enumerate(s):
 b='aeiou'.find(c)
 if b>=0:mask^=1<<b
 if mask in first:best=max(best,i-first[mask])
 else:first[mask]=i
print(best)
`};
add(meta(slug,'prefix-sums','subarray-sum-hashing','bitmask','One line containing s, without quotes.','Print the longest valid substring length.','Use O(|s|) time and 32 parity states.'),rs,cases,(s,l)=>l==='python'?s.replace('{0:-1}','{0:0}'):s.replace('first[0]=-1','first[0]=0'));
}
// 3. Enumerate possible centers and multiplicities independently.
{
const slug='find-the-maximum-number-of-elements-in-subset';
const brute=a=>{let best=1;for(let mask=1;mask<1<<a.length;mask++){const v=a.filter((_,i)=>mask>>i&1).sort((a,b)=>a-b);if(v.length%2===0)continue;let ok=true;for(let i=0;i<v.length-1;i+=2){if(v[i]!==v[i+1]||v[i]*v[i]!==v[i+2])ok=false;}if(ok)best=Math.max(best,v.length);}return best;};
const rows=[[5,4,1,2,2],[1,3,2,4],[1,1],[1,1,1,1],[2,2,4,4,16],[2,2,4,4],[1000000000,1000000000]];for(let i=0;i<18;i++)rows.push(Array.from({length:2+rnd(8)},()=>[1,2,4,16,3,9][rnd(6)]));
const cases=rows.map(a=>[ai(a),brute(a)]);cases.push([ai(Array(100000).fill(1)),99999],[ai(Array(100000).fill(1000000000)),1]);
const body='int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();sort(a,n);ll best=1;for(int i=0;i<n;){ll x=a[i];int j=i;while(j<n&&a[j]==x)j++;if(x==1){best=max(best,(j-i-1)/2*2+1);}else{ll len=0;while(x<=1000000000){int l=lower(a,n,x),r=lower(a,n,x+1),c=r-l;if(c==0){len--;break;}if(c==1){len++;break;}len+=2;if(x>31622){len--;break;}x=x*x;}best=max(best,len);}i=j;}out(best);';
const rs=refs(body,`from collections import Counter
f=Counter(a[1:]);best=1
for x in f:
 if x==1:best=max(best,(f[x]-1)//2*2+1);continue
 k=x;length=0
 while True:
  c=f[k]
  if c==0:length-=1;break
  if c==1:length+=1;break
  length+=2;k*=k
 best=max(best,length)
print(best)`);
add(meta(slug,'greedy','local-choices','frequency-map','n followed by n positive integers.','Print the maximum valid subset size.','Use sorting/counts and repeated squaring; O(n log n log log(max(nums))) time or better. Stop before squaring would exceed the input range.'),rs,cases,(s,l)=>l==='python'?s.replace('(f[x]-1)//2*2+1','f[x]'):s.replace('(j-i-1)/2*2+1','j-i'));
}
// 4. Exhaustive matching oracle on small arrays.
{
const slug='find-the-maximum-number-of-marked-indices';
const brute=a=>{const memo=new Map();function go(mask){if(memo.has(mask))return memo.get(mask);let ans=0;for(let i=0;i<a.length;i++)if(!(mask>>i&1))for(let j=i+1;j<a.length;j++)if(!(mask>>j&1)&&(2*a[i]<=a[j]||2*a[j]<=a[i]))ans=Math.max(ans,2+go(mask|1<<i|1<<j));memo.set(mask,ans);return ans;}return go(0);};
const rows=[[3,5,2,4],[9,2,5,4],[7,6,8],[1],[2,4],[2,3,4,5,6]];for(let i=0;i<20;i++)rows.push(vec(1+rnd(9)));
const cases=rows.map(a=>[ai(a),brute(a)]);cases.push([ai([...Array(50000).fill(1),...Array(50000).fill(1000000000)]),100000]);
const rs=refs('int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();sort(a,n);int i=0;for(int j=(n+1)/2;j<n&&i<n/2;j++)if(2*a[i]<=a[j])i++;out(2*i);',`n=a[0];v=sorted(a[1:]);i=0
for j in range((n+1)//2,n):
 if i<n//2 and 2*v[i]<=v[j]:i+=1
print(2*i)`);
add(meta(slug,'greedy','local-choices','opposite-pointers','n followed by n integers.','Print the maximum number of marked indices.','Use O(n log n) sorting followed by linear matching.'),rs,cases,(s,l)=>l==='python'?s.replace('2*v[i]<=v[j]','2*v[i]<v[j]'):s.replace('2*a[i]<=a[j]','2*a[i]<a[j]'));
}
// 5. Unbounded coin-change DP oracle, independently of greedy Fibonacci subtraction.
{
const slug='find-the-minimum-number-of-fibonacci-numbers-whose-sum-is-k';
const f=[1,2];while(f.at(-1)<1000000000)f.push(f.at(-1)+f.at(-2));
const dp=Array(10001).fill(Infinity);dp[0]=0;for(let k=1;k<dp.length;k++)for(const x of f)if(x<=k)dp[k]=Math.min(dp[k],dp[k-x]+1);
const rows=[7,10,19,1,2,3,4,10000];for(let i=0;i<20;i++)rows.push(1+rnd(10000));const cases=rows.map(k=>[k+'\n',dp[k]]);
// Large expected value uses exhaustive meet-in-the-middle subset enumeration of Zeckendorf digits.
const k=1000000000,small=f.filter(x=>x<=k),half=Math.floor(small.length/2),left=new Map();function subsets(v,cb){function go(i,s,c,prev){if(i===v.length){cb(s,c);return;}go(i+1,s,c,false);if(!prev)go(i+1,s+v[i],c+1,true);}go(0,0,0,false);}subsets(small.slice(0,half),(s,c)=>left.set(s,Math.min(left.get(s)??Infinity,c)));let best=Infinity;subsets(small.slice(half),(s,c)=>{if(left.has(k-s))best=Math.min(best,c+left.get(k-s));});cases.push([k+'\n',best]);
const rs=refs('ll k=next();ll *f=arr(50);f[0]=1;f[1]=2;int n=2;while(f[n-1]<=k){f[n]=f[n-1]+f[n-2];n++;}int ans=0;for(int i=n-1;i>=0;i--)if(f[i]<=k){k-=f[i];ans++;}out(ans);',`k=a[0];f=[1,2]
while f[-1]<=k:f.append(f[-1]+f[-2])
ans=0
for x in reversed(f):
 if x<=k:k-=x;ans+=1
print(ans)`);
add(meta(slug,'greedy','local-choices','sorting-decisions','One integer k.','Print the minimum count.','Use O(log k) time by considering Fibonacci values in decreasing order.'),rs,cases,(s,l)=>l==='python'?s.replace('if x<=k','if x<k'):s.replace('f[i]<=k','f[i]<k'));
}
// 6. Enumerate distinct positive choices for tiny inputs; BigInt arithmetic for large formula cases.
{
const slug='find-the-minimum-possible-sum-of-a-beautiful-array';
function brute(n,t){let best=Infinity;function go(v,sum,chosen){if(chosen.length===n){best=Math.min(best,sum);return;}if(sum>=best||v>n+t)return;go(v+1,sum,chosen);if(!chosen.includes(t-v))go(v+1,sum+v,[...chosen,v]);}go(1,0,[]);return best;}
const rows=[[2,3],[3,3],[1,1],[4,1],[3,6],[4,5]];for(let i=0;i<12;i++)rows.push([1+rnd(4),1+rnd(8)]);const cases=rows.map(([n,t])=>[n+' '+t+'\n',brute(n,t)]);
for(const [n,t]of [[1000000000,1000000000],[1000000000,1],[1000000000,2]]){const a=BigInt(Math.min(n,Math.floor(t/2))),b=BigInt(n)-a,T=BigInt(t);cases.push([n+' '+t+'\n',String((a*(a+1n)/2n+b*(2n*T+b-1n)/2n)%1000000007n)]);}
const rs=refs('ll n=next(),t=next(),x=min(n,t/2),y=n-x;out((x*(x+1)/2+y*(2*t+y-1)/2)%1000000007);',`n,t=a;x=min(n,t//2);y=n-x
print((x*(x+1)//2+y*(2*t+y-1)//2)%1000000007)`);
add(meta(slug,'greedy','local-choices','modular-arithmetic','Two integers n and target.','Print the minimum sum modulo 1000000007.','Use O(1) arithmetic with 64-bit intermediate values; do not construct an array of length n.'),rs,cases,(s,l)=>l==='python'?s.replace('t//2','(t-1)//2'):s.replace('t/2','(t-1)/2'));
}
// 7. Enumerate all subsequences for small arrays.
{
const slug='find-the-most-competitive-subsequence';
function brute(v,k){let best=null;function go(i,a){if(a.length===k){if(best===null||a.some((x,j)=>x!==best[j]&&a.slice(0,j).every((z,h)=>z===best[h])&&x<best[j]))best=a;return;}if(v.length-i<k-a.length)return;go(i+1,[...a,v[i]]);go(i+1,a);}go(0,[]);return best;}
const rows=[[[3,5,2,6],2],[[2,4,3,3,5,4,9,6],4],[[1],1],[[3,2,1],3],[[3,2,1],1]];for(let i=0;i<20;i++){let v=vec(1+rnd(9),8,0);rows.push([v,1+rnd(v.length)]);}const cases=rows.map(([v,k])=>[ai(v)+k+'\n',brute(v,k)]);cases.push([ai(Array.from({length:40000},(_,i)=>40000-i))+'20000\n',Array.from({length:20000},(_,i)=>20000-i)]);
const rs=refs('int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();int k=(int)next(),sz=0;ll *st=arr(n);for(int i=0;i<n;i++){while(sz>0&&st[sz-1]>a[i]&&sz+n-i>k)sz--;if(sz<k)st[sz++]=a[i];}for(int i=0;i<k;i++)out(st[i]);',`n=a[0];v=a[1:n+1];k=a[-1];st=[]
for i,x in enumerate(v):
 while st and st[-1]>x and len(st)+n-i>k:st.pop()
 if len(st)<k:st.append(x)
print(*st)`);
add(meta(slug,'stack-queue','monotonic-stack','monotonic-increasing-stack','n, then n array values, then k.','Print the k elements of the lexicographically smallest subsequence.','Use O(n) time with a monotonic stack.'),rs,cases,(s,l)=>l==='python'?s.replace('len(st)+n-i>k','len(st)+n-i>=k'):s.replace('sz+n-i>k','sz+n-i>=k'));
}
// 8. Prefix set-intersection oracle, retaining original repeated-length input format.
{
const slug='find-the-prefix-common-array-of-two-arrays';
const rows=[[[1,3,2,4],[3,1,2,4]],[[2,3,1],[3,1,2]],[[1],[1]]];for(let z=0;z<20;z++){let n=1+rnd(50),a=Array.from({length:n},(_,i)=>i+1),b=[...a];for(let i=n-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];j=rnd(i+1);[b[i],b[j]]=[b[j],b[i]];}rows.push([a,b]);}
const cases=rows.map(([a,b])=>[ai(a)+ai(b),a.map((_,i)=>a.slice(0,i+1).filter(x=>b.slice(0,i+1).includes(x)).length)]);
const rs=refs('int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();int m=(int)next();ll *b=arr(n);for(int i=0;i<n;i++)b[i]=next();ll *f=arr(n+1);int ans=0;for(int i=0;i<n;i++){if(++f[(int)a[i]]==2)ans++;if(++f[(int)b[i]]==2)ans++;out(ans);}',`n=a[0];x=a[1:n+1];y=a[n+2:];f=[0]*(n+1);ans=0;out=[]
for u,v in zip(x,y):
 f[u]+=1;ans+=f[u]==2
 f[v]+=1;ans+=f[v]==2
 out.append(ans)
print(*out)`);
add(meta(slug,'prefix-sums','cumulative-frequency','cumulative-frequency','n, n values of permutation A, n again, then n values of permutation B.','Print n prefix common counts.','Use O(n) time and O(n) auxiliary space.'),rs,cases,(s,l)=>l==='python'?s.replace('ans+=f[v]==2','ans+=f[v]==1'):s.replace('++f[(int)b[i]]==2','++f[(int)b[i]]==1'));
}
// 9. Recompute every prefix conversion from its definition for small tests.
{
const slug='find-the-score-of-all-prefixes-of-an-array';const rows=[[2,3,7,5,10],[1,1,2,4,8,16],[1],[10,1,1]];for(let i=0;i<20;i++)rows.push(vec(1+rnd(25)));const cases=rows.map(v=>[ai(v),v.map((_,i)=>v.slice(0,i+1).reduce((s,x,j)=>s+x+Math.max(...v.slice(0,j+1)),0))]);cases.push([ai(Array(12000).fill(1000000000)),Array.from({length:12000},(_,i)=>2000000000*(i+1))]);
const rs=refs('int n=(int)next();ll best=0,sum=0;for(int i=0;i<n;i++){ll x=next();best=max(best,x);sum+=x+best;out(sum);}',`n=a[0];best=0;s=0;out=[]
for x in a[1:]:
 best=max(best,x);s+=x+best;out.append(s)
print(*out)`);
add(meta(slug,'prefix-sums','prefix-array','prefix-suffix','n followed by n integers.','Print n prefix scores using 64-bit integers.','Use O(n) time.'),rs,cases,(s,l)=>l==='python'?s.replace('best=max(best,x)','best=x'):s.replace('best=max(best,x)','best=x'));
}
// 10. Direct circular simulation for small k and closed-form maximum-size inputs.
{
const slug='find-the-student-that-will-replace-the-chalk';const rows=[[[5,1,5],22],[[3,4,1,2],25],[[1],1],[[2],1],[[1,2],3]];for(let i=0;i<20;i++)rows.push([vec(1+rnd(12)),1+rnd(500)]);const cases=rows.map(([v,k])=>{let i=0;while(k>=v[i]){k-=v[i];i=(i+1)%v.length;}return[ai(v)+(rows.find(x=>x[0]===v)[1])+'\n',i];});cases.push([ai(Array(100000).fill(100000))+'1000000000\n',10000],[ai(Array(100000).fill(1))+'1000000000\n',0]);
const rs=refs('int n=(int)next();ll *a=arr(n);ll sum=0;for(int i=0;i<n;i++){a[i]=next();sum+=a[i];}ll k=next()%sum;int ans=0;while(k>=a[ans]){k-=a[ans];ans++;}out(ans);',`n=a[0];v=a[1:n+1];k=a[-1]%sum(v);i=0
while k>=v[i]:k-=v[i];i+=1
print(i)`);
add(meta(slug,'prefix-sums','prefix-array','prefix-suffix','n, then n chalk requirements, then k.','Print the zero-based student index.','Use O(n) time; total chalk for one round may exceed signed 32-bit.'),rs,cases,(s,l)=>l==='python'?s.replace('while k>=v[i]','while k>v[i]'):s.replace('while(k>=a[ans])','while(k>a[ans])'));
}
// 11. Geometric pairwise peak-containment oracle; sorted interval envelope reference.
{
const slug='finding-the-number-of-visible-mountains';const rows=[[[2,2],[6,3],[5,4]],[[1,3],[1,3]],[[1,1]],[[2,1],[4,1],[3,3]],[[4,2],[5,1]]];for(let z=0;z<20;z++)rows.push(Array.from({length:1+rnd(15)},()=>[1+rnd(20),1+rnd(20)]));const input=v=>v.length+' 2\n'+v.map(x=>x.join(' ')).join('\n')+'\n';const cases=rows.map(v=>[input(v),v.filter(([x,y],i)=>!v.some(([u,w],j)=>i!==j&&w-Math.abs(u-x)>=y)).length]);cases.push([input(Array.from({length:100000},(_,i)=>[i+1,1])),100000],[input(Array(100000).fill([100000,100000])),0]);
const rs=refs('int n=(int)next(),cols=(int)next();ll *a=arr(n);for(int i=0;i<n;i++){ll x=next(),y=next();a[i]=(x-y+100000)*400001+(200001-x-y);}sort(a,n);ll far=-1;int ans=0;for(int i=0;i<n;){int j=i+1;while(j<n&&a[j]==a[i])j++;ll r=200001-a[i]%400001;if(r>far&&j==i+1)ans++;far=max(far,r);i=j;}out(ans);',`n=a[0];v=sorted((a[i]-a[i+1],-a[i]-a[i+1]) for i in range(2,len(a),2));i=0;far=-1;ans=0
while i<n:
 j=i+1
 while j<n and v[j]==v[i]:j+=1
 r=-v[i][1]
 if r>far and j==i+1:ans+=1
 far=max(far,r);i=j
print(ans)`);
add(meta(slug,'greedy','intervals','interval-selection','n and 2, then n rows containing peak coordinates x y.','Print the number of visible mountains.','A peak (x,y) is covered by (u,v) exactly when y <= v-|x-u|, including equality. Duplicate peaks hide one another. Use O(n log n) time.'),rs,cases,(s,l)=>l==='python'?s.replace('r>far and j==i+1','r>far'):s.replace('r>far&&j==i+1','r>far'));
}
// 12. Recursive placement oracle, with ragged group lengths explicitly encoded.
{
const slug='form-array-by-concatenating-subarrays-of-another-array';const rows=[[[[1,-1,-1],[3,-2,0]],[1,-1,0,1,-1,-1,3,-2,0]],[[[10,-2],[1,2,3,4]],[1,2,3,4,10,-2]],[[[1,2,3],[3,4]],[7,7,1,2,3,4,7,7]],[[[1],[1]],[1]],[[[-10000000,10000000]],[-10000000,10000000]]];for(let z=0;z<20;z++)rows.push([Array.from({length:1+rnd(3)},()=>vec(1+rnd(3),4,-1)),vec(1+rnd(12),4,-1)]);const inp=(g,v)=>g.length+'\n'+g.map(ai).join('')+ai(v);function oracle(g,v){function dfs(k,p){if(k===g.length)return true;for(let i=p;i+g[k].length<=v.length;i++)if(g[k].every((x,j)=>v[i+j]===x)&&dfs(k+1,i+g[k].length))return true;return false;}return dfs(0,0);}const cases=rows.map(([g,v])=>[inp(g,v),oracle(g,v)]);cases.push([inp(Array.from({length:1000},()=>[1]),Array(1000).fill(1)),true],[inp([Array(999).fill(1).concat(2)],Array(1000).fill(1)),false]);
const rs=refs('int m=(int)next();ll *len=arr(m);ll *g=arr(1000);int total=0;for(int i=0;i<m;i++){len[i]=next();for(int j=0;j<len[i];j++)g[total++]=next();}int n=(int)next();ll *v=arr(n);for(int i=0;i<n;i++)v[i]=next();int p=0,off=0,ok=1;for(int i=0;i<m;i++){int found=0;while(p+len[i]<=n){int eq=1;for(int j=0;j<len[i];j++)if(g[off+j]!=v[p+j])eq=0;if(eq==1){found=1;p+=(int)len[i];break;}p++;}if(found==0){ok=0;break;}off+=(int)len[i];}yes(ok==1);',`it=iter(a);m=next(it);g=[]
for _ in range(m):
 z=next(it);g.append([next(it) for _ in range(z)])
n=next(it);v=list(it);p=0;ok=True
for row in g:
 while p+len(row)<=n and v[p:p+len(row)]!=row:p+=1
 if p+len(row)>n:ok=False;break
 p+=len(row)
print(str(ok).lower())`);
add(meta(slug,'greedy','local-choices','string-matching','Number of groups g; for each group, its length followed by its values; then nums length n and n values. Groups can have different lengths.','Print true or false.','Choose nonoverlapping matches in group order. O(n * sum(group lengths)) time is sufficient for the original limits.'),rs,cases,(s,l)=>l==='python'?s.replace('p+=len(row)','p+=len(row)-1'):s.replace('p+=(int)len[i]','p+=(int)len[i]-1'));
}
// 13. Enumerate target values and subsets independently of sliding-window reference.
{
const slug='frequency-of-the-most-frequent-element';function brute(v,k){let best=1;for(let mask=1;mask<1<<v.length;mask++){let w=v.filter((_,i)=>mask>>i&1),mx=Math.max(...w),cost=w.reduce((s,x)=>s+mx-x,0);if(cost<=k)best=Math.max(best,w.length);}return best;}const rows=[[[1,2,4],5],[[1,4,8,13],5],[[3,9,6],2],[[1],1],[[1,2],1]];for(let z=0;z<20;z++)rows.push([vec(1+rnd(9)),1+rnd(30)]);const cases=rows.map(([v,k])=>[ai(v)+k+'\n',brute(v,k)]);cases.push([ai(Array(100000).fill(100000))+'100000\n',100000],[ai([...Array(50000).fill(1),...Array(50000).fill(100000)])+'100000\n',50001]);
const rs=refs('int n=(int)next();ll *v=arr(n);for(int i=0;i<n;i++)v[i]=next();ll k=next();sort(v,n);ll sum=0;int l=0,best=0;for(int r=0;r<n;r++){sum+=v[r];while(v[r]*(r-l+1)-sum>k)sum-=v[l++];best=(int)max(best,r-l+1);}out(best);',`n=a[0];v=sorted(a[1:n+1]);k=a[-1];l=0;s=0;best=0
for r,x in enumerate(v):
 s+=x
 while x*(r-l+1)-s>k:s-=v[l];l+=1
 best=max(best,r-l+1)
print(best)`);
add(meta(slug,'sliding-window','variable-window','variable-window','n, n array values, then k.','Print the maximum obtainable frequency.','Use O(n log n) time and 64-bit window cost arithmetic.'),rs,cases,(s,l)=>l==='python'?s.replace('x*(r-l+1)-s>k','x*(r-l+1)-s>=k'):s.replace('v[r]*(r-l+1)-sum>k','v[r]*(r-l+1)-sum>=k'));
}
// 14. Oracle enumerates all cells at Manhattan distance d from each center.
{
const slug='get-biggest-three-rhombus-sums-in-a-grid';const rows=[[[3,4,5,1,3],[3,3,4,2,3],[20,30,200,40,10],[1,5,5,4,1],[4,3,2,2,5]],[[1,2,3],[4,5,6],[7,8,9]],[[7,7,7]],[[1]]];for(let z=0;z<15;z++)rows.push(Array.from({length:1+rnd(6)},()=>vec(1,10))); // replaced below with rectangular random matrices
for(let z=4;z<rows.length;z++){let m=1+rnd(6),n=1+rnd(6);rows[z]=Array.from({length:m},()=>vec(n,30));}
const inp=g=>g.length+' '+g[0].length+'\n'+g.map(r=>r.join(' ')).join('\n')+'\n';function oracle(g){const sums=new Set(),m=g.length,n=g[0].length;for(let r=0;r<m;r++)for(let c=0;c<n;c++)for(let d=0;d<=Math.min(r,c,m-1-r,n-1-c);d++){let s=0;for(let i=0;i<m;i++)for(let j=0;j<n;j++)if(Math.abs(i-r)+Math.abs(j-c)===d)s+=g[i][j];sums.add(s);}return [...sums].sort((a,b)=>b-a).slice(0,3);}const cases=rows.map(g=>[inp(g),oracle(g)]);cases.push([inp(Array.from({length:50},()=>Array(50).fill(100000))),[9600000,9200000,8800000]]);
const body='int m=(int)next(),n=(int)next();ll *g=arr(m*n);for(int i=0;i<m*n;i++)g[i]=next();ll *top=arr(3);for(int r=0;r<m;r++)for(int c=0;c<n;c++)for(int d=0;d<=min(min(r,c),min(m-1-r,n-1-c));d++){ll s=0;if(d==0)s=g[r*n+c];else for(int k=0;k<d;k++){s+=g[(r-d+k)*n+c+k];s+=g[(r+k)*n+c+d-k];s+=g[(r+d-k)*n+c-k];s+=g[(r-k)*n+c-d+k];}int exists=0;for(int k=0;k<3;k++)if(top[k]==s)exists=1;if(exists==0){for(int k=0;k<3;k++)if(s>top[k]){for(int j=2;j>k;j--)top[j]=top[j-1];top[k]=s;break;}}}for(int i=0;i<3;i++)if(top[i]>0)out(top[i]);';
const rs=refs(body,`m,n=a[:2];g=[a[2+i*n:2+(i+1)*n] for i in range(m)];sums=set()
for r in range(m):
 for c in range(n):
  sums.add(g[r][c])
  for d in range(1,min(r,c,m-1-r,n-1-c)+1):
   s=0
   for k in range(d):s+=g[r-d+k][c+k]+g[r+k][c+d-k]+g[r+d-k][c-k]+g[r-k][c-d+k]
   sums.add(s)
print(*sorted(sums,reverse=True)[:3])`);
add(meta(slug,'prefix-sums','range-sums','range-sum','Rows m and columns n, then m rows of n integers.','Print up to three distinct border sums in decreasing order.','A radius d rhombus centered at (r,c) consists exactly of cells with |i-r|+|j-c|=d; d=0 includes one cell. O(m*n*min(m,n)^2) direct border enumeration is sufficient for m,n<=50.'),rs,cases,(s,l)=>l==='python'?s.replace('reverse=True','reverse=False'):s.replace('if(s>top[k])','if(s<top[k])'));
}
// 15. Exhaustive enumeration of both robots' turning columns.
{
const slug='grid-game';const rows=[[[2,5,4],[1,5,1]],[[3,3,1],[8,5,2]],[[1],[1]],[[1,3,1,15],[1,3,3,1]]];for(let i=0;i<20;i++){let n=1+rnd(10);rows.push([vec(n),vec(n)]);}const inp=g=>'2 '+g[0].length+'\n'+g.map(x=>x.join(' ')).join('\n')+'\n';function oracle(g){let n=g[0].length,best=Infinity;for(let p=0;p<n;p++){let h=g.map(x=>[...x]);for(let c=0;c<=p;c++)h[0][c]=0;for(let c=p;c<n;c++)h[1][c]=0;let worst=0;for(let q=0;q<n;q++)worst=Math.max(worst,h[0].slice(0,q+1).reduce((s,x)=>s+x,0)+h[1].slice(q).reduce((s,x)=>s+x,0));best=Math.min(best,worst);}return best;}const cases=rows.map(g=>[inp(g),oracle(g)]);cases.push([inp([Array(50000).fill(100000),Array(50000).fill(100000)]),2500000000]);
const rs=refs('int rows=(int)next(),n=(int)next();ll *a=arr(n);ll *b=arr(n);ll top=0;for(int i=0;i<n;i++){a[i]=next();top+=a[i];}for(int i=0;i<n;i++)b[i]=next();ll bottom=0,best=1000000000000000LL;for(int i=0;i<n;i++){top-=a[i];best=min(best,max(top,bottom));bottom+=b[i];}out(best);',`n=a[1];top=a[2:2+n];bottom=a[2+n:];s=sum(top);b=0;best=10**30
for i in range(n):
 s-=top[i];best=min(best,max(s,b));b+=bottom[i]
print(best)`);
add(meta(slug,'prefix-sums','prefix-array','prefix-suffix','2 and n, followed by the top row and bottom row (n values each).','Print the points collected by the second robot under optimal play.','Use O(n) time and 64-bit sums.'),rs,cases,(s,l)=>l==='python'?s.replace('max(s,b)','min(s,b)'):s.replace('max(top,bottom)','min(top,bottom)'));
}
// 16. Exhaustive assignment of small card multisets into consecutive groups.
{
const slug='hand-of-straights';function oracle(v,k){if(v.length%k)return false;function go(a){if(!a.length)return true;const first=a[0];for(let start=first-k+1;start<=first;start++){let b=[...a],ok=true;for(let x=start;x<start+k;x++){let i=b.indexOf(x);if(i<0){ok=false;break;}b.splice(i,1);}if(ok&&go(b))return true;}return false;}return go(v);}const rows=[[[1,2,3,6,2,3,4,7,8],3],[[1,2,3,4,5],4],[[0],1],[[0,0,1,1],2],[[1,1],2]];for(let i=0;i<20;i++){let v=vec(1+rnd(9),7,0);rows.push([v,1+rnd(v.length)]);}const cases=rows.map(([v,k])=>[ai(v)+k+'\n',oracle(v,k)]);cases.push([ai(Array.from({length:10000},(_,i)=>1000000000-9999+i))+'10000\n',true],[ai(Array(10000).fill(1))+'2\n',false]);
const rs=refs('int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();int k=(int)next();sort(a,n);ll *used=arr(n);int ok=n%k==0?1:0;for(int i=0;i<n&&ok==1;i++)if(used[i]==0){for(int j=0;j<k;j++){int p=lower(a,n,a[i]+j);while(p<n&&a[p]==a[i]+j&&used[p]!=0)p++;if(p==n||a[p]!=a[i]+j){ok=0;break;}used[p]=1;}}yes(ok==1);',`from collections import Counter
n=a[0];v=a[1:n+1];k=a[-1];f=Counter(v);ok=n%k==0
for x in sorted(f):
 if not ok:break
 c=f[x]
 if c:
  for y in range(x,x+k):
   if f[y]<c:ok=False;break
   f[y]-=c
print(str(ok).lower())`);
// C implementation updated below to consume a whole multiplicity at once, avoiding quadratic duplicate scans.
const body='int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();int k=(int)next();sort(a,n);ll *cnt=arr(n);for(int i=0;i<n;){int j=i;while(j<n&&a[j]==a[i])j++;cnt[i]=j-i;i=j;}int ok=n%k==0?1:0;for(int i=0;i<n&&ok==1;i++)if(cnt[i]>0){ll c=cnt[i];for(int j=0;j<k;j++){int p=lower(a,n,a[i]+j);if(p==n||a[p]!=a[i]+j||cnt[p]<c){ok=0;break;}cnt[p]-=c;}}yes(ok==1);';const better=refs(body,rs.python.replace('import sys\na=list(map(int,sys.stdin.buffer.read().split()))\n',''));add(meta(slug,'greedy','local-choices','frequency-map','n, n card values, then groupSize.','Print true if all cards can be partitioned, otherwise false.','Use frequency counts and sorted keys in O(n log n) time. Each successful group consumes at least groupSize cards.'),better,cases,(s,l)=>l==='python'?s.replace('range(x,x+k)','range(x,x+k-1)'):s.replace('j<k;j++','j<k-1;j++'));
}
// 17. Cubic index-triple oracle; two running minima in the reference.
{
const slug='increasing-triplet-subsequence';function oracle(a){for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++)if(a[i]<a[j]&&a[j]<a[k])return true;return false;}const rows=[[1,2,3,4,5],[5,4,3,2,1],[2,1,5,0,4,6],[1],[1,1,1],[-2147483648,0,2147483647]];for(let i=0;i<20;i++)rows.push(vec(1+rnd(15),15,-7));const cases=rows.map(a=>[ai(a),oracle(a)]);cases.push([ai(Array(500000).fill(2147483647)),false],[ai([...Array(499998).fill(-2147483648),0,2147483647]),true]);
const rs=refs('int n=(int)next();ll first=3000000000LL,second=3000000000LL;int ok=0;for(int i=0;i<n;i++){ll x=next();if(x<=first)first=x;else if(x<=second)second=x;else ok=1;}yes(ok==1);',`first=second=float('inf');ok=False
for x in a[1:]:
 if x<=first:first=x
 elif x<=second:second=x
 else:ok=True
print(str(ok).lower())`);
add(meta(slug,'greedy','local-choices','same-direction-pointers','n followed by n signed 32-bit integers.','Print true or false.','Use O(n) time and O(1) auxiliary space. The triplet must be strictly increasing.'),rs,cases,(s,l)=>l==='python'?s.replace('x<=first','x<first').replace('x<=second','x<second'):s.replace('x<=first','x<first').replace('x<=second','x<second'));
}
// 18. Direct rectangle updates for small cases; closed-form full-grid performance case.
{
const slug='increment-submatrices-by-one';const rows=[[3,[[1,1,2,2],[0,0,1,1]]],[2,[[0,0,1,1]]],[1,[[0,0,0,0]]],[3,[[1,1,1,1],[1,1,1,1]]]];for(let z=0;z<15;z++){let n=1+rnd(8);rows.push([n,Array.from({length:1+rnd(15)},()=>{let r=rnd(n),s=rnd(n),c=rnd(n),d=rnd(n);return[Math.min(r,s),Math.min(c,d),Math.max(r,s),Math.max(c,d)];})]);}const inp=(n,q)=>n+'\n'+q.length+' 4\n'+q.map(x=>x.join(' ')).join('\n')+'\n';const output=g=>g.map(x=>x.join(' ')).join('\n');const cases=rows.map(([n,q])=>{let g=Array.from({length:n},()=>Array(n).fill(0));for(const [r,c,s,d]of q)for(let i=r;i<=s;i++)for(let j=c;j<=d;j++)g[i][j]++;return[inp(n,q),output(g)];});cases.push([inp(180,Array(10000).fill([0,0,179,179])),output(Array.from({length:180},()=>Array(180).fill(10000)))]);
const rs=refs('int n=(int)next(),q=(int)next(),cols=(int)next(),w=n+1;ll *d=arr(w*w);for(int z=0;z<q;z++){int r=(int)next(),c=(int)next(),s=(int)next(),t=(int)next();d[r*w+c]++;d[(s+1)*w+c]--;d[r*w+t+1]--;d[(s+1)*w+t+1]++;}for(int i=0;i<n;i++){for(int j=0;j<n;j++){if(i>0)d[i*w+j]+=d[(i-1)*w+j];if(j>0)d[i*w+j]+=d[i*w+j-1];if(i>0&&j>0)d[i*w+j]-=d[(i-1)*w+j-1];if(j>0)putchar(32);printf("%lld",d[i*w+j]);}putchar(10);}',`n,q=a[:2];d=[[0]*(n+1) for _ in range(n+1)]
for z in range(q):
 r,c,s,t=a[3+4*z:7+4*z];d[r][c]+=1;d[s+1][c]-=1;d[r][t+1]-=1;d[s+1][t+1]+=1
for i in range(n):
 for j in range(n):
  if i:d[i][j]+=d[i-1][j]
  if j:d[i][j]+=d[i][j-1]
  if i and j:d[i][j]-=d[i-1][j-1]
 print(*d[i][:n])`);
rs.java=JHEAD+'public static void main(String[]args)throws Exception{int n=(int)next(),q=(int)next(),cols=(int)next(),w=n+1;long[] d=arr(w*w);for(int z=0;z<q;z++){int r=(int)next(),c=(int)next(),s=(int)next(),t=(int)next();d[r*w+c]++;d[(s+1)*w+c]--;d[r*w+t+1]--;d[(s+1)*w+t+1]++;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){for(int j=0;j<n;j++){if(i>0)d[i*w+j]+=d[(i-1)*w+j];if(j>0)d[i*w+j]+=d[i*w+j-1];if(i>0&&j>0)d[i*w+j]-=d[(i-1)*w+j-1];if(j>0)sb.append(\' \');sb.append(d[i*w+j]);}sb.append(\'\\n\');}System.out.print(sb);}}';
add(meta(slug,'prefix-sums','range-sums','range-sum','n, then q and 4, then q inclusive rectangles row1 col1 row2 col2.','Print n rows of n space-separated matrix entries (row-major whitespace is equivalent).','Use O(n^2+q) time with a 2D difference array.'),rs,cases,(s,l)=>l==='python'?s.replace('d[s+1][t+1]+=1','d[s+1][t+1]-=1'):s.replace('d[(s+1)*w+t+1]++','d[(s+1)*w+t+1]--'));
}
// 19. Pairwise index-distance oracle; two directional count/sum passes.
{
const slug='intervals-between-identical-elements';const rows=[[2,1,3,1,2,3,3],[10,5,10,10],[1],[1,1],[1,2,3]];for(let z=0;z<20;z++)rows.push(vec(1+rnd(30),8));const cases=rows.map(v=>[ai(v),v.map((x,i)=>v.reduce((s,y,j)=>s+(x===y?Math.abs(i-j):0),0))]);const n=15000;cases.push([ai(Array(n).fill(100000)),Array.from({length:n},(_,i)=>i*(i+1)/2+(n-i-1)*(n-i)/2)]);
const rs=refs('int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();ll *cnt=arr(100001);ll *sum=arr(100001);ll *ans=arr(n);for(int i=0;i<n;i++){int x=(int)a[i];ans[i]=cnt[x]*i-sum[x];cnt[x]++;sum[x]+=i;}for(int x=0;x<=100000;x++){cnt[x]=0;sum[x]=0;}for(int i=n-1;i>=0;i--){int x=(int)a[i];ans[i]+=sum[x]-cnt[x]*i;cnt[x]++;sum[x]+=i;}for(int i=0;i<n;i++)out(ans[i]);',`from collections import defaultdict
n=a[0];v=a[1:];cnt=defaultdict(int);s=defaultdict(int);out=[0]*n
for i,x in enumerate(v):out[i]=cnt[x]*i-s[x];cnt[x]+=1;s[x]+=i
cnt.clear();s.clear()
for i in range(n-1,-1,-1):
 x=v[i];out[i]+=s[x]-cnt[x]*i;cnt[x]+=1;s[x]+=i
print(*out)`);
add(meta(slug,'prefix-sums','prefix-array','prefix-suffix','n followed by n values.','Print n distance sums as 64-bit integers.','Use O(n+100000) time with two directional passes.'),rs,cases,(s,l)=>l==='python'?s.replace('out[i]+=s[x]-cnt[x]*i','out[i]+=0'):s.replace('ans[i]+=sum[x]-cnt[x]*i','ans[i]+=0'));
}
// 20. Repeated reachability relaxation oracle; iterative BFS reference.
{
const slug='jump-game-iii';function oracle(v,start){let r=new Set([start]),change=true;while(change){change=false;for(let i=0;i<v.length;i++)if(r.has(i))for(const j of [i-v[i],i+v[i]])if(j>=0&&j<v.length&&!r.has(j)){r.add(j);change=true;}}return [...r].some(i=>v[i]===0);}const rows=[[[4,2,3,0,3,1,2],5],[[4,2,3,0,3,1,2],0],[[3,0,2,1,2],2],[[0],0],[[0,1],1]];for(let z=0;z<20;z++){let n=1+rnd(20);rows.push([vec(n,n,0),rnd(n)]);}const cases=rows.map(([v,s])=>[ai(v)+s+'\n',oracle(v,s)]);cases.push([ai([...Array(49999).fill(1),0])+'0\n',true],[ai([0,...Array(49999).fill(1)])+'49999\n',true],[ai(Array(50000).fill(1))+'0\n',false]);
const rs=refs('int n=(int)next();ll *a=arr(n);for(int i=0;i<n;i++)a[i]=next();int start=(int)next();ll *q=arr(n);ll *seen=arr(n);int h=0,t=0,ok=0;q[t++]=start;seen[start]=1;while(h<t){int i=(int)q[h++];if(a[i]==0){ok=1;break;}for(int sign=-1;sign<=1;sign+=2){int j=i+sign*(int)a[i];if(j>=0&&j<n&&seen[j]==0){seen[j]=1;q[t++]=j;}}}yes(ok==1);',`n=a[0];v=a[1:n+1];start=a[-1];q=[start];seen={start};ok=False
for i in q:
 if v[i]==0:ok=True;break
 for j in (i-v[i],i+v[i]):
  if 0<=j<n and j not in seen:seen.add(j);q.append(j)
print(str(ok).lower())`);
add(meta(slug,'graphs','bfs','graph-bfs','n, n array values, then zero-based start.','Print true if a zero-valued position is reachable, otherwise false.','Use iterative graph traversal in O(n) time; mark visited positions to avoid cycles.'),rs,cases,(s,l)=>l==='python'?s.replace('(i-v[i],i+v[i])','(i+v[i],)'):s.replace('int sign=-1','int sign=1'));
}
module.exports={intermediateLegacyRepairBatch10C:specs};
