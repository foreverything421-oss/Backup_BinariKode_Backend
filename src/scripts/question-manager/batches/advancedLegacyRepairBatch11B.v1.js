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

const buildAdvSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds,
  difficultyScore = 7, estimatedTimeMinutes = 35,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Model the state or connectivity invariant carefully.', 'Check boundary cases, unreachable states, and 64-bit bounds.'],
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
    originReference: `batches/advancedLegacyRepairBatch11B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch11B.v1.js#${slug}`,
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

let _seed = 424242;
const rnd = (n) => { _seed = (Math.imul(_seed, 1664525) + 1013904223) >>> 0; return _seed % n; };

function mutate(rs, from, to, name) {
  const out = {};
  for (const [l, s] of Object.entries(rs)) {
    if (!s.includes(from)) throw new Error(`Missing mutant pattern ${from} in ${l}`);
    out[l] = [{ name, code: s.replace(from, to) }];
  }
  return out;
}

const advancedLegacyRepairBatch11B = [];

// 1. check-if-there-is-a-path-with-equal-number-of-0s-and-1s
{
  const solve = (g) => {
    const r = g.length, c = g[0].length;
    if ((r + c - 1) % 2 !== 0) return 'false';
    const half = (r + c - 1) / 2;
    const dp = Array.from({ length: r }, () => Array.from({ length: c }, () => new Set()));
    dp[0][0].add(g[0][0]);
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
      if (i > 0) for (const v of dp[i - 1][j]) dp[i][j].add(v + g[i][j]);
      if (j > 0) for (const v of dp[i][j - 1]) dp[i][j].add(v + g[i][j]);
    }
    return dp[r - 1][c - 1].has(half) ? 'true' : 'false';
  };
  const cases = [
    [[0, 1, 0, 0], [0, 1, 0, 0], [1, 0, 1, 0]],
    [[1, 1, 0], [0, 0, 1], [1, 0, 0]],
    [[0, 1]],
    [[0, 0]],
    [[1, 0, 1], [0, 1, 0]],
  ];
  for (let i = 0; i < 15; i++) {
    const r = 2 + rnd(6), c = 2 + rnd(6);
    cases.push(Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\nif (r+c-1)%2:print('false');sys.exit(0)\nmn=[[10**9]*c for _ in range(r)];mx=[[-10**9]*c for _ in range(r)]\nmn[0][0]=mx[0][0]=g[0][0]\nfor i in range(r):\n    for j in range(c):\n        if i:mn[i][j]=min(mn[i][j],mn[i-1][j]+g[i][j]);mx[i][j]=max(mx[i][j],mx[i-1][j]+g[i][j])\n        if j:mn[i][j]=min(mn[i][j],mn[i][j-1]+g[i][j]);mx[i][j]=max(mx[i][j],mx[i][j-1]+g[i][j])\nh=(r+c-1)//2\nprint('true' if mn[r-1][c-1]<=h<=mx[r-1][c-1] else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]g=new int[r][c],mn=new int[r][c],mx=new int[r][c];for(int i=0;i<r;i++)for(int j=0;j<c;j++){g[i][j]=sc.nextInt();mn[i][j]=1000000;mx[i][j]=-1000000;}if((r+c-1)%2!=0){System.out.println("false");return;}mn[0][0]=mx[0][0]=g[0][0];for(int i=0;i<r;i++)for(int j=0;j<c;j++){if(i>0){mn[i][j]=Math.min(mn[i][j],mn[i-1][j]+g[i][j]);mx[i][j]=Math.max(mx[i][j],mx[i-1][j]+g[i][j]);}if(j>0){mn[i][j]=Math.min(mn[i][j],mn[i][j-1]+g[i][j]);mx[i][j]=Math.max(mx[i][j],mx[i][j-1]+g[i][j]);}}int h=(r+c-1)/2;System.out.println((mn[r-1][c-1]<=h&&h<=mx[r-1][c-1])?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\nint g[105][105],mn[105][105],mx[105][105];int main(){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&g[i][j]);mn[i][j]=1000000;mx[i][j]=-1000000;}if((r+c-1)%2){puts("false");return 0;}mn[0][0]=mx[0][0]=g[0][0];for(int i=0;i<r;i++)for(int j=0;j<c;j++){if(i){if(mn[i-1][j]+g[i][j]<mn[i][j])mn[i][j]=mn[i-1][j]+g[i][j];if(mx[i-1][j]+g[i][j]>mx[i][j])mx[i][j]=mx[i-1][j]+g[i][j];}if(j){if(mn[i][j-1]+g[i][j]<mn[i][j])mn[i][j]=mn[i][j-1]+g[i][j];if(mx[i][j-1]+g[i][j]>mx[i][j])mx[i][j]=mx[i][j-1]+g[i][j];}}int h=(r+c-1)/2;puts((mn[r-1][c-1]<=h&&h<=mx[r-1][c-1])?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\nint g[105][105],mn[105][105],mx[105][105];int main(void){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&g[i][j]);mn[i][j]=1000000;mx[i][j]=-1000000;}if((r+c-1)%2){puts("false");return 0;}mn[0][0]=mx[0][0]=g[0][0];for(int i=0;i<r;i++)for(int j=0;j<c;j++){if(i){if(mn[i-1][j]+g[i][j]<mn[i][j])mn[i][j]=mn[i-1][j]+g[i][j];if(mx[i-1][j]+g[i][j]>mx[i][j])mx[i][j]=mx[i-1][j]+g[i][j];}if(j){if(mn[i][j-1]+g[i][j]<mn[i][j])mn[i][j]=mn[i][j-1]+g[i][j];if(mx[i][j-1]+g[i][j]>mx[i][j])mx[i][j]=mx[i][j-1]+g[i][j];}}int h=(r+c-1)/2;puts((mn[r-1][c-1]<=h&&h<=mx[r-1][c-1])?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'check-if-there-is-a-path-with-equal-number-of-0s-and-1s', title: 'Check if There is a Path With Equal Number of 0s and 1s',
    description: 'Given a 0-indexed m x n binary matrix grid, you can move right or down from (0,0) to (m-1,n-1). Return true if there is a path with an equal number of 0s and 1s, or false otherwise.',
    inputFormat: 'Line 1: R C. Next R lines: C binary digits.', outputFormat: 'true or false.', constraints: '1 <= R, C <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, '(r+c-1)%2', '0', 'ignore-odd-path-length-parity'),
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Path length 6 can have three 0s and three 1s.', 'Path length 5 is odd so equal 0s and 1s is impossible.'],
  }));
}

// 2. check-if-there-is-a-valid-partition-for-the-array
{
  const solve = (a) => {
    const n = a.length, dp = Array(n + 1).fill(false);
    dp[0] = true;
    for (let i = 2; i <= n; i++) {
      if (a[i - 1] === a[i - 2] && dp[i - 2]) dp[i] = true;
      if (i >= 3 && dp[i - 3]) {
        if (a[i - 1] === a[i - 2] && a[i - 2] === a[i - 3]) dp[i] = true;
        if (a[i - 1] === a[i - 2] + 1 && a[i - 2] === a[i - 3] + 1) dp[i] = true;
      }
    }
    return dp[n] ? 'true' : 'false';
  };
  const cases = [[4, 4, 4, 5, 6], [1, 1, 1, 2], [1, 1], [1, 2, 3], [1, 2]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(5)));
  cases.push(Array(100000).fill(7));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];dp=[False]*(n+1);dp[0]=True\nfor i in range(2,n+1):\n    if a[i-1]==a[i-2] and dp[i-2]:dp[i]=True\n    elif i>=3 and dp[i-3] and ((a[i-1]==a[i-2]==a[i-3]) or (a[i-1]==a[i-2]+1 and a[i-2]==a[i-3]+1)):dp[i]=True\nprint('true' if dp[n] else 'false')\n`,
    java: `import java.io.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]b=System.in.readAllBytes();int p=0,l=b.length;int[]a=new int[100005];int idx=0;while(p<l){while(p<l&&b[p]<=32)p++;if(p>=l)break;int x=0;while(p<l&&b[p]>32)x=x*10+(b[p++]-48);a[idx++]=x;}int n=a[0];boolean[]dp=new boolean[n+1];dp[0]=true;for(int i=2;i<=n;i++){if(a[i]==a[i-1]&&dp[i-2])dp[i]=true;else if(i>=3&&dp[i-3]&&((a[i]==a[i-1]&&a[i-1]==a[i-2])||(a[i]==a[i-1]+1&&a[i-1]==a[i-2]+1)))dp[i]=true;}System.out.println(dp[n]?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\nint a[100005];char dp[100005];int main(){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);dp[0]=1;for(int i=2;i<=n;i++){if(a[i-1]==a[i-2]&&dp[i-2])dp[i]=1;else if(i>=3&&dp[i-3]&&((a[i-1]==a[i-2]&&a[i-2]==a[i-3])||(a[i-1]==a[i-2]+1&&a[i-2]==a[i-3]+1)))dp[i]=1;}puts(dp[n]?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];char dp[100005];int main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);dp[0]=1;for(int i=2;i<=n;i++){if(a[i-1]==a[i-2]&&dp[i-2])dp[i]=1;else if(i>=3&&dp[i-3]&&((a[i-1]==a[i-2]&&a[i-2]==a[i-3])||(a[i-1]==a[i-2]+1&&a[i-2]==a[i-3]+1)))dp[i]=1;}puts(dp[n]?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'check-if-there-is-a-valid-partition-for-the-array', title: 'Check if There is a Valid Partition For The Array',
    description: 'Given a 0-indexed integer array nums, return true if it can be partitioned into contiguous subarrays where each subarray has either 2 equal elements, 3 equal elements, or 3 consecutive increasing elements.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'true or false.', constraints: '2 <= n <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i-1]==a[i-2]+1 and a[i-2]==a[i-3]+1', 'False'),
      java: rs.java.replace('a[i]==a[i-1]+1&&a[i-1]==a[i-2]+1', 'false'),
      cpp: rs.cpp.replace('a[i-1]==a[i-2]+1&&a[i-2]==a[i-3]+1', '0'),
      c: rs.c.replace('a[i-1]==a[i-2]+1&&a[i-2]==a[i-3]+1', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Partition into [4,4] and [4,5,6].', 'No valid partition exists.'],
  }));
}

// 3. check-if-there-is-a-valid-path-in-a-grid
{
  const dirs = { 1: [[0, -1], [0, 1]], 2: [[-1, 0], [1, 0]], 3: [[0, -1], [1, 0]], 4: [[0, 1], [1, 0]], 5: [[0, -1], [-1, 0]], 6: [[0, 1], [-1, 0]] };
  const solve = (g) => {
    const r = g.length, c = g[0].length;
    const vis = Array.from({ length: r }, () => Array(c).fill(false));
    const q = [[0, 0]]; vis[0][0] = true;
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      if (x === r - 1 && y === c - 1) return 'true';
      for (const [dx, dy] of dirs[g[x][y]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < r && ny >= 0 && ny < c && !vis[nx][ny]) {
          if (dirs[g[nx][ny]].some(([bx, by]) => nx + bx === x && ny + by === y)) {
            vis[nx][ny] = true; q.push([nx, ny]);
          }
        }
      }
    }
    return 'false';
  };
  const cases = [
    [[2, 4, 3], [6, 5, 2]],
    [[1, 2, 1], [1, 2, 1]],
    [[1, 1, 2]],
    [[1, 1, 1, 1, 1, 1, 3]],
    [[2], [2], [2], [2], [2], [2], [6]],
  ];
  for (let i = 0; i < 15; i++) {
    const r = 2 + rnd(5), c = 2 + rnd(5);
    cases.push(Array.from({ length: r }, () => Array.from({ length: c }, () => 1 + rnd(6))));
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\nD={1:((0,-1),(0,1)),2:((-1,0),(1,0)),3:((0,-1),(1,0)),4:((0,1),(1,0)),5:((0,-1),(-1,0)),6:((0,1),(-1,0))}\nvis=[[False]*c for _ in range(r)];vis[0][0]=True;q=deque([(0,0)])\nwhile q:\n    x,y=q.popleft()\n    if x==r-1 and y==c-1:print('true');sys.exit(0)\n    for dx,dy in D[g[x][y]]:\n        nx,ny=x+dx,y+dy\n        if 0<=nx<r and 0<=ny<c and not vis[nx][ny] and (-dx,-dy) in D[g[nx][ny]]:vis[nx][ny]=True;q.append((nx,ny))\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]g=new int[r][c];for(int i=0;i<r;i++)for(int j=0;j<c;j++)g[i][j]=sc.nextInt();int[][][]D={{{}},{{0,-1},{0,1}},{{-1,0},{1,0}},{{0,-1},{1,0}},{{0,1},{1,0}},{{0,-1},{-1,0}},{{0,1},{-1,0}}};boolean[][]vis=new boolean[r][c];ArrayDeque<int[]>q=new ArrayDeque<>();q.add(new int[]{0,0});vis[0][0]=true;while(!q.isEmpty()){int[]p=q.remove();int x=p[0],y=p[1];if(x==r-1&&y==c-1){System.out.println("true");return;}for(int[]d:D[g[x][y]]){int nx=x+d[0],ny=y+d[1];if(nx>=0&&nx<r&&ny>=0&&ny<c&&!vis[nx][ny]){for(int[]b:D[g[nx][ny]])if(b[0]==-d[0]&&b[1]==-d[1]){vis[nx][ny]=true;q.add(new int[]{nx,ny});}}}}System.out.println("false");}}\n`,
    cpp: `#include <stdio.h>\nint g[305][305],qx[90005],qy[90005];char vis[305][305];int D[7][2][2]={{{0,0},{0,0}},{{0,-1},{0,1}},{{-1,0},{1,0}},{{0,-1},{1,0}},{{0,1},{1,0}},{{0,-1},{-1,0}},{{0,1},{-1,0}}};int main(){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);int h=0,t=0;qx[t]=0;qy[t++]=0;vis[0][0]=1;while(h<t){int x=qx[h],y=qy[h++];if(x==r-1&&y==c-1){puts("true");return 0;}for(int k=0;k<2;k++){int dx=D[g[x][y]][k][0],dy=D[g[x][y]][k][1],nx=x+dx,ny=y+dy;if(nx>=0&&nx<r&&ny>=0&&ny<c&&!vis[nx][ny])for(int m=0;m<2;m++)if(D[g[nx][ny]][m][0]==-dx&&D[g[nx][ny]][m][1]==-dy){vis[nx][ny]=1;qx[t]=nx;qy[t++]=ny;}}}puts("false");return 0;}\n`,
    c: `#include <stdio.h>\nint g[305][305],qx[90005],qy[90005];char vis[305][305];int D[7][2][2]={{{0,0},{0,0}},{{0,-1},{0,1}},{{-1,0},{1,0}},{{0,-1},{1,0}},{{0,1},{1,0}},{{0,-1},{-1,0}},{{0,1},{-1,0}}};int main(void){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);int h=0,t=0;qx[t]=0;qy[t++]=0;vis[0][0]=1;while(h<t){int x=qx[h],y=qy[h++];if(x==r-1&&y==c-1){puts("true");return 0;}for(int k=0;k<2;k++){int dx=D[g[x][y]][k][0],dy=D[g[x][y]][k][1],nx=x+dx,ny=y+dy;if(nx>=0&&nx<r&&ny>=0&&ny<c&&!vis[nx][ny])for(int m=0;m<2;m++)if(D[g[nx][ny]][m][0]==-dx&&D[g[nx][ny]][m][1]==-dy){vis[nx][ny]=1;qx[t]=nx;qy[t++]=ny;}}}puts("false");return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'check-if-there-is-a-valid-path-in-a-grid', title: 'Check if There is a Valid Path in a Grid',
    description: 'Given an m x n grid where each cell has a street type (1..6), return true if there is a connected path from (0,0) to (m-1,n-1) following matching street connections.',
    inputFormat: 'Line 1: R C. Next R lines: C street types (1..6).', outputFormat: 'true or false.', constraints: '1 <= R, C <= 300',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['graph-bfs'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and (-dx,-dy) in D[g[nx][ny]]', ''),
      java: rs.java.replace('if(b[0]==-d[0]&&b[1]==-d[1])', ''),
      cpp: rs.cpp.replace('if(D[g[nx][ny]][m][0]==-dx&&D[g[nx][ny]][m][1]==-dy)', ''),
      c: rs.c.replace('if(D[g[nx][ny]][m][0]==-dx&&D[g[nx][ny]][m][1]==-dy)', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Connected path exists from (0,0) to (1,2).', 'Streets do not connect to (1,2).'],
  }));
}

// 4. checking-existence-of-edge-length-limited-paths
{
  const solve = (n, edges, queries) => {
    const p = Array.from({ length: n }, (_, i) => i);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    const es = [...edges].sort((a, b) => a[2] - b[2]);
    const qs = queries.map((q, i) => [q[2], q[0], q[1], i]).sort((a, b) => a[0] - b[0]);
    const ans = Array(queries.length).fill('false');
    let ei = 0;
    for (const [lim, u, v, idx] of qs) {
      while (ei < es.length && es[ei][2] < lim) {
        const ra = find(es[ei][0]), rb = find(es[ei][1]);
        if (ra !== rb) p[ra] = rb;
        ei++;
      }
      if (find(u) === find(v)) ans[idx] = 'true';
    }
    return ans.join(' ');
  };
  const cases = [
    [3, [[0, 1, 2], [1, 2, 4], [2, 0, 8], [1, 0, 16]], [[0, 1, 2], [0, 2, 5]]],
    [5, [[0, 1, 10], [1, 2, 5], [2, 3, 9], [3, 4, 13]], [[0, 4, 14], [1, 4, 13]]],
    [2, [[0, 1, 5]], [[0, 1, 5], [0, 1, 6]]],
    [3, [], [[0, 1, 10], [0, 0, 1]]],
    [4, [[0, 1, 1], [1, 2, 2], [2, 3, 3]], [[0, 3, 4], [0, 3, 3]]],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 3 + rnd(6), m = 1 + rnd(10), q = 1 + rnd(6);
    const es = Array.from({ length: m }, () => [rnd(n), rnd(n), 1 + rnd(20)]);
    const qs = Array.from({ length: q }, () => [rnd(n), rnd(n), 1 + rnd(25)]);
    cases.push([n, es, qs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\nes=[(next(it),next(it),next(it)) for _ in range(m)];q=next(it);next(it)\nqs=[(next(it),next(it),next(it),i) for i in range(q)]\np=list(range(n))\ndef find(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nes.sort(key=lambda x:x[2]);qs.sort(key=lambda x:x[2])\nans=['false']*q;ei=0\nfor u,v,lim,idx in qs:\n    while ei<m and es[ei][2]<lim:\n        ra,rb=find(es[ei][0]),find(es[ei][1])\n        if ra!=rb:p[ra]=rb\n        ei+=1\n    if find(u)==find(v):ans[idx]='true'\nprint(' '.join(ans))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[][]es=new int[m][3];for(int i=0;i<m;i++){es[i][0]=sc.nextInt();es[i][1]=sc.nextInt();es[i][2]=sc.nextInt();}int q=sc.nextInt();sc.nextInt();int[][]qs=new int[q][4];for(int i=0;i<q;i++){qs[i][0]=sc.nextInt();qs[i][1]=sc.nextInt();qs[i][2]=sc.nextInt();qs[i][3]=i;}Arrays.sort(es,(a,b)->Integer.compare(a[2],b[2]));Arrays.sort(qs,(a,b)->Integer.compare(a[2],b[2]));p=new int[n];for(int i=0;i<n;i++)p[i]=i;boolean[]ans=new boolean[q];int ei=0;for(int[]qu:qs){while(ei<m&&es[ei][2]<qu[2]){int ra=find(es[ei][0]),rb=find(es[ei][1]);if(ra!=rb)p[ra]=rb;ei++;}if(find(qu[0])==find(qu[1]))ans[qu[3]]=true;}StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){if(i>0)sb.append(' ');sb.append(ans[i]?"true":"false");}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v,w,i;}E;int cmp(const void*a,const void*b){return ((const E*)a)->w-((const E*)b)->w;}\nint p[100005];E es[100005],qs[100005];char ans[100005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(){int n,m,c,q;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",&es[i].u,&es[i].v,&es[i].w);scanf("%d%d",&q,&c);for(int i=0;i<q;i++){scanf("%d%d%d",&qs[i].u,&qs[i].v,&qs[i].w);qs[i].i=i;}qsort(es,m,sizeof(E),cmp);qsort(qs,q,sizeof(E),cmp);for(int i=0;i<n;i++)p[i]=i;int ei=0;for(int i=0;i<q;i++){while(ei<m&&es[ei].w<qs[i].w){int ra=find(es[ei].u),rb=find(es[ei].v);if(ra!=rb)p[ra]=rb;ei++;}ans[qs[i].i]=find(qs[i].u)==find(qs[i].v);}for(int i=0;i<q;i++){if(i)putchar(32);printf("%s",ans[i]?"true":"false");}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v,w,i;}E;int cmp(const void*a,const void*b){return ((const E*)a)->w-((const E*)b)->w;}\nint p[100005];E es[100005],qs[100005];char ans[100005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(void){int n,m,c,q;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",&es[i].u,&es[i].v,&es[i].w);scanf("%d%d",&q,&c);for(int i=0;i<q;i++){scanf("%d%d%d",&qs[i].u,&qs[i].v,&qs[i].w);qs[i].i=i;}qsort(es,m,sizeof(E),cmp);qsort(qs,q,sizeof(E),cmp);for(int i=0;i<n;i++)p[i]=i;int ei=0;for(int i=0;i<q;i++){while(ei<m&&es[ei].w<qs[i].w){int ra=find(es[ei].u),rb=find(es[ei].v);if(ra!=rb)p[ra]=rb;ei++;}ans[qs[i].i]=find(qs[i].u)==find(qs[i].v);}for(int i=0;i<q;i++){if(i)putchar(32);printf("%s",ans[i]?"true":"false");}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'checking-existence-of-edge-length-limited-paths', title: 'Checking Existence of Edge Length Limited Paths',
    description: 'Given an undirected graph of n nodes, edgeList, and queries [p, q, limit], determine for each query whether there is a path between p and q whose every edge has weight strictly less than limit.',
    inputFormat: 'Line 1: n. Then m 3 and m edges (u v w). Then q 3 and q queries (p q limit).', outputFormat: 'q space-separated booleans (true/false).', constraints: '2 <= n <= 10^5\n0 <= m, q <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<lim', '<=lim'),
      java: rs.java.replace('<qu[2]', '<=qu[2]'),
      cpp: rs.cpp.replace('<qs[i].w', '<=qs[i].w'),
      c: rs.c.replace('<qs[i].w', '<=qs[i].w'),
    },
    pairs: cases, makeCase: ([n, es, qs]) => ({
      input: `${n}\n${es.length} 3\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}${qs.length} 3\n${qs.map(q => q.join(' ')).join('\n')}\n`,
      output: solve(n, es, qs),
    }),
    explanations: ['No path with edges < 2; path 0-1-2 has edges < 5.', 'Path 0-1-2-3-4 has max edge 13 < 14.'],
  }));
}

// 5. cherry-pickup
{
  const solve = (g) => {
    const n = g.length, NEG = -1e9;
    let dp = Array.from({ length: n }, () => Array(n).fill(NEG));
    dp[0][0] = g[0][0] === -1 ? NEG : g[0][0];
    for (let k = 1; k <= 2 * (n - 1); k++) {
      const nd = Array.from({ length: n }, () => Array(n).fill(NEG));
      for (let r1 = Math.max(0, k - (n - 1)); r1 <= Math.min(n - 1, k); r1++) {
        const c1 = k - r1;
        if (g[r1][c1] === -1) continue;
        for (let r2 = Math.max(0, k - (n - 1)); r2 <= Math.min(n - 1, k); r2++) {
          const c2 = k - r2;
          if (g[r2][c2] === -1) continue;
          let best = NEG;
          for (const pr1 of [r1, r1 - 1]) for (const pr2 of [r2, r2 - 1]) {
            if (pr1 >= 0 && pr2 >= 0) best = Math.max(best, dp[pr1][pr2]);
          }
          if (best >= 0) nd[r1][r2] = best + g[r1][c1] + (r1 === r2 ? 0 : g[r2][c2]);
        }
      }
      dp = nd;
    }
    return Math.max(0, dp[n - 1][n - 1]);
  };
  const cases = [
    [[0, 1, -1], [1, 0, -1], [1, 1, 1]],
    [[1, 1, -1], [1, -1, 1], [-1, 1, 1]],
    [[1]],
    [[0, 1], [1, 0]],
    [[1, 1, 1], [1, -1, 1], [1, 1, 1]],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(5);
    const g = Array.from({ length: n }, () => Array.from({ length: n }, () => (rnd(5) === 0 ? -1 : rnd(2))));
    g[0][0] = 1; g[n - 1][n - 1] = 1;
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[2+i*n:2+(i+1)*n] for i in range(n)];NEG=-10**9\ndp=[[NEG]*n for _ in range(n)];dp[0][0]=g[0][0] if g[0][0]!=-1 else NEG\nfor k in range(1,2*n-1):\n    nd=[[NEG]*n for _ in range(n)]\n    for r1 in range(max(0,k-n+1),min(n,k+1)):\n        c1=k-r1\n        if g[r1][c1]==-1:continue\n        for r2 in range(max(0,k-n+1),min(n,k+1)):\n            c2=k-r2\n            if g[r2][c2]==-1:continue\n            b=max(dp[p1][p2] for p1 in(r1,r1-1) for p2 in(r2,r2-1) if p1>=0 and p2>=0)\n            if b>=0:nd[r1][r2]=b+g[r1][c1]+(0 if r1==r2 else g[r2][c2])\n    dp=nd\nprint(max(0,dp[n-1][n-1]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]g=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int NEG=-1000000000;int[][]dp=new int[n][n];for(int[]r:dp)Arrays.fill(r,NEG);dp[0][0]=g[0][0];for(int k=1;k<=2*n-2;k++){int[][]nd=new int[n][n];for(int[]r:nd)Arrays.fill(r,NEG);for(int r1=Math.max(0,k-n+1);r1<=Math.min(n-1,k);r1++){int c1=k-r1;if(g[r1][c1]==-1)continue;for(int r2=Math.max(0,k-n+1);r2<=Math.min(n-1,k);r2++){int c2=k-r2;if(g[r2][c2]==-1)continue;int b=NEG;for(int p1=r1-1;p1<=r1;p1++)for(int p2=r2-1;p2<=r2;p2++)if(p1>=0&&p2>=0)b=Math.max(b,dp[p1][p2]);if(b>=0)nd[r1][r2]=b+g[r1][c1]+(r1==r2?0:g[r2][c2]);}}dp=nd;}System.out.println(Math.max(0,dp[n-1][n-1]));}}\n`,
    cpp: `#include <stdio.h>\nint g[55][55],dp[55][55],nd[55][55];int main(){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);dp[i][j]=-1000000000;}dp[0][0]=g[0][0];for(int k=1;k<=2*n-2;k++){for(int i=0;i<n;i++)for(int j=0;j<n;j++)nd[i][j]=-1000000000;for(int r1=0;r1<n;r1++){int c1=k-r1;if(c1<0||c1>=n||g[r1][c1]==-1)continue;for(int r2=0;r2<n;r2++){int c2=k-r2;if(c2<0||c2>=n||g[r2][c2]==-1)continue;int b=-1000000000;for(int p1=r1-1;p1<=r1;p1++)for(int p2=r2-1;p2<=r2;p2++)if(p1>=0&&p2>=0&&dp[p1][p2]>b)b=dp[p1][p2];if(b>=0)nd[r1][r2]=b+g[r1][c1]+(r1==r2?0:g[r2][c2]);}}for(int i=0;i<n;i++)for(int j=0;j<n;j++)dp[i][j]=nd[i][j];}printf("%d\\n",dp[n-1][n-1]>0?dp[n-1][n-1]:0);return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55],dp[55][55],nd[55][55];int main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);dp[i][j]=-1000000000;}dp[0][0]=g[0][0];for(int k=1;k<=2*n-2;k++){for(int i=0;i<n;i++)for(int j=0;j<n;j++)nd[i][j]=-1000000000;for(int r1=0;r1<n;r1++){int c1=k-r1;if(c1<0||c1>=n||g[r1][c1]==-1)continue;for(int r2=0;r2<n;r2++){int c2=k-r2;if(c2<0||c2>=n||g[r2][c2]==-1)continue;int b=-1000000000;for(int p1=r1-1;p1<=r1;p1++)for(int p2=r2-1;p2<=r2;p2++)if(p1>=0&&p2>=0&&dp[p1][p2]>b)b=dp[p1][p2];if(b>=0)nd[r1][r2]=b+g[r1][c1]+(r1==r2?0:g[r2][c2]);}}for(int i=0;i<n;i++)for(int j=0;j<n;j++)dp[i][j]=nd[i][j];}printf("%d\\n",dp[n-1][n-1]>0?dp[n-1][n-1]:0);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'cherry-pickup', title: 'Cherry Pickup',
    description: 'Given an n x n grid where 0 is empty, 1 is a cherry, and -1 is a thorn, collect maximum cherries walking from (0,0) to (n-1,n-1) (down/right) and returning to (0,0) (up/left).',
    inputFormat: 'Line 1: n n. Next n lines: n integers (-1, 0, or 1).', outputFormat: 'Maximum cherries collected.', constraints: '1 <= n <= 50',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('0 if r1==r2 else g[r2][c2]', 'g[r2][c2]'),
      java: rs.java.replace('r1==r2?0:g[r2][c2]', 'g[r2][c2]'),
      cpp: rs.cpp.replace('r1==r2?0:g[r2][c2]', 'g[r2][c2]'),
      c: rs.c.replace('r1==r2?0:g[r2][c2]', 'g[r2][c2]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Collect all 5 cherries.', 'Blocked by thorns -> 0.'],
  }));
}

// 6. closest-dessert-cost
{
  const solve = (bases, tops, target) => {
    let best = bases[0];
    const upd = (v) => {
      if (Math.abs(v - target) < Math.abs(best - target) || (Math.abs(v - target) === Math.abs(best - target) && v < best)) best = v;
    };
    const dfs = (i, cur) => {
      if (i === tops.length) { upd(cur); return; }
      dfs(i + 1, cur);
      dfs(i + 1, cur + tops[i]);
      dfs(i + 1, cur + 2 * tops[i]);
    };
    for (const b of bases) dfs(0, b);
    return best;
  };
  const cases = [
    [[1, 7], [3, 4], 10],
    [[2, 3], [4, 5, 100], 18],
    [[3, 10], [2, 5], 9],
    [[10], [1], 1],
    [[4], [9], 9],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 1 + rnd(4), m = 1 + rnd(6);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), Array.from({ length: m }, () => 1 + rnd(20)), 1 + rnd(50)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];b=d[1:1+n];m=d[1+n];t=d[2+n:2+n+m];target=d[-1]\nbest=b[0]\ndef dfs(i,cur):\n    global best\n    if i==m:\n        if abs(cur-target)<abs(best-target) or (abs(cur-target)==abs(best-target) and cur<best):best=cur\n        return\n    dfs(i+1,cur);dfs(i+1,cur+t[i]);dfs(i+1,cur+2*t[i])\nfor x in b:dfs(0,x)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{static int m,target,best;static int[]t;static void dfs(int i,int cur){if(i==m){int d1=Math.abs(cur-target),d2=Math.abs(best-target);if(d1<d2||(d1==d2&&cur<best))best=cur;return;}dfs(i+1,cur);dfs(i+1,cur+t[i]);dfs(i+1,cur+2*t[i]);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]b=new int[n];for(int i=0;i<n;i++)b[i]=sc.nextInt();m=sc.nextInt();t=new int[m];for(int i=0;i<m;i++)t[i]=sc.nextInt();target=sc.nextInt();best=b[0];for(int x:b)dfs(0,x);System.out.println(best);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\nint n,m,target,best,b[15],t[15];void dfs(int i,int cur){if(i==m){int d1=abs(cur-target),d2=abs(best-target);if(d1<d2||(d1==d2&&cur<best))best=cur;return;}dfs(i+1,cur);dfs(i+1,cur+t[i]);dfs(i+1,cur+2*t[i]);}int main(){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",b+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",t+i);scanf("%d",&target);best=b[0];for(int i=0;i<n;i++)dfs(0,b[i]);printf("%d\\n",best);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint n,m,target,best,b[15],t[15];void dfs(int i,int cur){if(i==m){int d1=abs(cur-target),d2=abs(best-target);if(d1<d2||(d1==d2&&cur<best))best=cur;return;}dfs(i+1,cur);dfs(i+1,cur+t[i]);dfs(i+1,cur+2*t[i]);}int main(void){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",b+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",t+i);scanf("%d",&target);best=b[0];for(int i=0;i<n;i++)dfs(0,b[i]);printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'closest-dessert-cost', title: 'Closest Dessert Cost',
    description: 'Choose 1 ice cream base and at most 2 of each topping type to get a total cost closest to target. If there is a tie, return the smaller cost.',
    inputFormat: 'Line 1: n. Line 2: n baseCosts. Line 3: m. Line 4: m toppingCosts. Line 5: target.', outputFormat: 'Closest dessert cost.', constraints: '1 <= n, m <= 10\n1 <= costs, target <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subset-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'cur+2*t[i]', 'cur+t[i]', 'allow-at-most-one-per-topping'),
    pairs: cases, makeCase: ([b, t, trg]) => ({ input: `${b.length}\n${b.join(' ')}\n${t.length}\n${t.join(' ')}\n${trg}\n`, output: solve(b, t, trg) }),
    explanations: ['7 + 3 = 10.', '2 + 4 + 10 + 1 = 17 is closest to 18.'],
  }));
}

// 7. collecting-chocolates
{
  const solve = (nums, x) => {
    const n = nums.length;
    const mn = [...nums];
    let best = BigInt(mn.reduce((s, v) => s + v, 0));
    for (let k = 1; k < n; k++) {
      let sum = BigInt(k) * BigInt(x);
      for (let i = 0; i < n; i++) {
        mn[i] = Math.min(mn[i], nums[(i + k) % n]);
        sum += BigInt(mn[i]);
      }
      if (sum < best) best = sum;
    }
    return best.toString();
  };
  const cases = [[[20, 1, 15], 5], [[1, 2, 3], 4], [[100], 10], [[5, 10, 1, 10], 2], [[1, 100, 100], 1]];
  for (let i = 0; i < 15; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(50)), 1 + rnd(20)]);
  cases.push([Array.from({ length: 1000 }, (_, i) => i + 1), 1000000000]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];x=d[1+n]\nmn=a[:];best=sum(mn)\nfor k in range(1,n):\n    s=k*x\n    for i in range(n):mn[i]=min(mn[i],a[(i+k)%n]);s+=mn[i]\n    best=min(best,s)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],mn=new long[n];long best=0;for(int i=0;i<n;i++){a[i]=sc.nextLong();mn[i]=a[i];best+=mn[i];}long x=sc.nextLong();for(int k=1;k<n;k++){long s=k*x;for(int i=0;i<n;i++){mn[i]=Math.min(mn[i],a[(i+k)%n]);s+=mn[i];}best=Math.min(best,s);}System.out.println(best);}}\n`,
    cpp: `#include <stdio.h>\nlong long a[1005],mn[1005];int main(){int n;long long x,best=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%lld",a+i);mn[i]=a[i];best+=mn[i];}scanf("%lld",&x);for(int k=1;k<n;k++){long long s=(long long)k*x;for(int i=0;i<n;i++){long long v=a[(i+k)%n];if(v<mn[i])mn[i]=v;s+=mn[i];}if(s<best)best=s;}printf("%lld\\n",best);return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[1005],mn[1005];int main(void){int n;long long x,best=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%lld",a+i);mn[i]=a[i];best+=mn[i];}scanf("%lld",&x);for(int k=1;k<n;k++){long long s=(long long)k*x;for(int i=0;i<n;i++){long long v=a[(i+k)%n];if(v<mn[i])mn[i]=v;s+=mn[i];}if(s<best)best=s;}printf("%lld\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'collecting-chocolates', title: 'Collecting Chocolates',
    description: 'Given array nums of length n (cost of chocolate type i) and shift cost x, you may rotate types at cost x per shift. Return the minimum total cost to collect all n chocolate types.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: x.', outputFormat: 'Minimum total cost.', constraints: '1 <= n <= 1000\n1 <= nums[i], x <= 10^9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s=k*x', 's=0'),
      java: rs.java.replace('long s=k*x;', 'long s=0;'),
      cpp: rs.cpp.replace('long long s=(long long)k*x;', 'long long s=0;'),
      c: rs.c.replace('long long s=(long long)k*x;', 'long long s=0;'),
    },
    pairs: cases, makeCase: ([a, x]) => ({ input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: solve(a, x) }),
    explanations: ['Two shifts (cost 10) + 3*1 = 13.', 'No shifts: 1 + 2 + 3 = 6.'],
  }));
}

// 8. combination-sum-iv
{
  const solve = (a, target) => {
    const dp = Array(target + 1).fill(0);
    dp[0] = 1;
    for (let s = 1; s <= target; s++) for (const x of a) if (s >= x) dp[s] += dp[s - x];
    return dp[target];
  };
  const cases = [[[1, 2, 3], 4], [[9], 3], [[1, 2], 5], [[2, 3, 5], 8], [[1], 10]];
  for (let i = 0; i < 15; i++) {
    const s = new Set();
    while (s.size < 2 + rnd(4)) s.add(1 + rnd(6));
    cases.push([[...s], 1 + rnd(10)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n];dp=[0]*(t+1);dp[0]=1\nfor s in range(1,t+1):\n    for x in a:\n        if s>=x:dp[s]+=dp[s-x]\nprint(dp[t])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt();long[]dp=new long[t+1];dp[0]=1;for(int s=1;s<=t;s++)for(int x:a)if(s>=x)dp[s]+=dp[s-x];System.out.println(dp[t]);}}\n`,
    cpp: `#include <stdio.h>\nint a[205];unsigned long long dp[1005];int main(){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);dp[0]=1;for(int s=1;s<=t;s++)for(int i=0;i<n;i++)if(s>=a[i])dp[s]+=dp[s-a[i]];printf("%llu\\n",dp[t]);return 0;}\n`,
    c: `#include <stdio.h>\nint a[205];unsigned long long dp[1005];int main(void){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);dp[0]=1;for(int s=1;s<=t;s++)for(int i=0;i<n;i++)if(s>=a[i])dp[s]+=dp[s-a[i]];printf("%llu\\n",dp[t]);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'combination-sum-iv', title: 'Combination Sum IV',
    description: 'Given an array of distinct integers nums and a target integer target, return the number of possible ordered combinations that add up to target.',
    inputFormat: 'Line 1: n. Line 2: n distinct integers. Line 3: target.', outputFormat: 'Number of ordered combinations.', constraints: '1 <= n <= 200\n1 <= nums[i], target <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'dp[0]=1', 'dp[0]=0', 'zero-base-case'),
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['7 ordered sequences sum to 4.', 'Cannot reach 3 using only 9.'],
  }));
}

// 9. complement-of-base-10-integer
{
  const solve = (n) => (n === 0 ? 1 : (n ^ ((1 << n.toString(2).length) - 1)) >>> 0);
  const cases = [5, 7, 10, 0, 1, 2, 3, 4, 8, 15, 16, 31, 32, 64, 127, 1000, 65535, 1048575, 500000000, 999999999];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint(1 if n==0 else n^((1<<n.bit_length())-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){int n=new Scanner(System.in).nextInt();if(n==0){System.out.println(1);return;}int m=1;while(m<=n)m<<=1;System.out.println(n^(m-1));}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;if(n==0){puts("1");return 0;}unsigned m=1;while(m<=(unsigned)n)m<<=1;printf("%u\\n",((unsigned)n)^(m-1));return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;if(n==0){puts("1");return 0;}unsigned m=1;while(m<=(unsigned)n)m<<=1;printf("%u\\n",((unsigned)n)^(m-1));return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'complement-of-base-10-integer', title: 'Complement of Base 10 Integer',
    description: 'The complement of an integer is obtained by flipping all 0s to 1s and all 1s to 0s in its binary representation (with 0 becoming 1). Return the complement of n.',
    inputFormat: 'Single integer n.', outputFormat: 'Complement integer.', constraints: '0 <= n < 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1 if n==0', '0 if n==0'),
      java: rs.java.replace('System.out.println(1);', 'System.out.println(0);'),
      cpp: rs.cpp.replace('puts("1");', 'puts("0");'),
      c: rs.c.replace('puts("1");', 'puts("0");'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 (101) -> 2 (010).', '7 (111) -> 0 (000).'],
  }));
}

// 10. connecting-cities-with-minimum-cost
{
  const solve = (n, edges) => {
    const p = Array.from({ length: n + 1 }, (_, i) => i);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    const es = [...edges].sort((a, b) => a[2] - b[2]);
    let cost = 0, used = 0;
    for (const [u, v, w] of es) {
      const ra = find(u), rb = find(v);
      if (ra !== rb) { p[ra] = rb; cost += w; used++; }
    }
    return used === n - 1 ? cost : -1;
  };
  const cases = [
    [3, [[1, 2, 5], [1, 3, 6], [2, 3, 1]]],
    [4, [[1, 2, 3], [3, 4, 4]]],
    [1, []],
    [2, [[1, 2, 10]]],
    [4, [[1, 2, 1], [2, 3, 2], [3, 4, 3], [1, 4, 10]]],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(8), m = rnd(15);
    cases.push([n, Array.from({ length: m }, () => [1 + rnd(n), 1 + rnd(n), 1 + rnd(30)])]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\nes=[(next(it),next(it),next(it)) for _ in range(m)];es.sort(key=lambda x:x[2])\np=list(range(n+1))\ndef find(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\ncost=used=0\nfor u,v,w in es:\n    ra,rb=find(u),find(v)\n    if ra!=rb:p[ra]=rb;cost+=w;used+=1\nprint(cost if used==n-1 else -1)\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[][]es=new int[m][3];for(int i=0;i<m;i++){es[i][0]=sc.nextInt();es[i][1]=sc.nextInt();es[i][2]=sc.nextInt();}Arrays.sort(es,(a,b)->Integer.compare(a[2],b[2]));p=new int[n+1];for(int i=0;i<=n;i++)p[i]=i;long cost=0;int used=0;for(int[]e:es){int ra=find(e[0]),rb=find(e[1]);if(ra!=rb){p[ra]=rb;cost+=e[2];used++;}}System.out.println(used==n-1?cost:-1);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v,w;}E;int cmp(const void*a,const void*b){return ((const E*)a)->w-((const E*)b)->w;}\nint p[10005];E es[10005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",&es[i].u,&es[i].v,&es[i].w);qsort(es,m,sizeof(E),cmp);for(int i=0;i<=n;i++)p[i]=i;long long cost=0;int used=0;for(int i=0;i<m;i++){int ra=find(es[i].u),rb=find(es[i].v);if(ra!=rb){p[ra]=rb;cost+=es[i].w;used++;}}printf("%lld\\n",used==n-1?cost:-1);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v,w;}E;int cmp(const void*a,const void*b){return ((const E*)a)->w-((const E*)b)->w;}\nint p[10005];E es[10005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",&es[i].u,&es[i].v,&es[i].w);qsort(es,m,sizeof(E),cmp);for(int i=0;i<=n;i++)p[i]=i;long long cost=0;int used=0;for(int i=0;i<m;i++){int ra=find(es[i].u),rb=find(es[i].v);if(ra!=rb){p[ra]=rb;cost+=es[i].w;used++;}}printf("%lld\\n",used==n-1?cost:-1);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'connecting-cities-with-minimum-cost', title: 'Connecting Cities With Minimum Cost',
    description: 'Given n cities labeled 1 to n and weighted undirected connections [x, y, cost], return the minimum cost to connect all cities, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: u v cost.', outputFormat: 'Minimum MST cost or -1.', constraints: '1 <= n <= 10^4\n0 <= m <= 10^4',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-rank', patternIds: ['union-rank'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'used==n-1', '1==1', 'ignore-disconnected-graph'),
    pairs: cases, makeCase: ([n, es]) => ({
      input: `${n}\n${es.length} 3\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}`,
      output: solve(n, es),
    }),
    explanations: ['Edges (1,2,5) and (2,3,1) give total cost 6.', 'City 1-2 and 3-4 are disconnected -> -1.'],
  }));
}

// 11. consecutive-numbers-sum
{
  const solve = (n) => {
    let ans = 0;
    for (let k = 1; k * (k - 1) / 2 < n; k++) if ((n - k * (k - 1) / 2) % k === 0) ans++;
    return ans;
  };
  const cases = [5, 9, 15, 1, 2, 3, 4, 6, 7, 8, 10, 12, 25, 100, 1000, 123456, 10000000, 99999999, 536870912, 1000000000];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nans=0;k=1\nwhile k*(k-1)//2<n:\n    if (n-k*(k-1)//2)%k==0:ans+=1\n    k+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){long n=new Scanner(System.in).nextLong();int ans=0;for(long k=1;k*(k-1)/2<n;k++)if((n-k*(k-1)/2)%k==0)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){long long n;if(scanf("%lld",&n)!=1)return 0;int ans=0;for(long long k=1;k*(k-1)/2<n;k++)if((n-k*(k-1)/2)%k==0)ans++;printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;int ans=0;for(long long k=1;k*(k-1)/2<n;k++)if((n-k*(k-1)/2)%k==0)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'consecutive-numbers-sum', title: 'Consecutive Numbers Sum',
    description: 'Given an integer n, return the number of ways you can write n as the sum of consecutive positive integers.',
    inputFormat: 'Single integer n.', outputFormat: 'Number of ways.', constraints: '1 <= n <= 10^9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'k=1', 'k=2', 'skip-single-term-representation'),
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 and 2+3.', '9, 4+5, and 2+3+4.'],
  }));
}

// 12. constrained-subsequence-sum
{
  const solve = (a, k) => {
    const n = a.length, dp = Array(n).fill(0), q = [];
    let best = -1e18;
    for (let i = 0; i < n; i++) {
      while (q.length && q[0] < i - k) q.shift();
      dp[i] = a[i] + (q.length ? Math.max(0, dp[q[0]]) : 0);
      best = Math.max(best, dp[i]);
      while (q.length && dp[q[q.length - 1]] <= dp[i]) q.pop();
      q.push(i);
    }
    return best;
  };
  const cases = [[[10, 2, -10, 5, 20], 2], [[-1, -2, -3], 1], [[10, -2, -10, -5, 20], 2], [[5], 1], [[-5, 10, -3, -3, 10], 2]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => rnd(31) - 15), 1 + rnd(n)]);
  }
  cases.push([Array(50000).fill(10000), 50000]);
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];dp=[0]*n;q=deque();best=-10**18\nfor i in range(n):\n    while q and q[0]<i-k:q.popleft()\n    dp[i]=a[i]+(max(0,dp[q[0]]) if q else 0)\n    best=max(best,dp[i])\n    while q and dp[q[-1]]<=dp[i]:q.pop()\n    q.append(i)\nprint(best)\n`,
    java: `import java.io.*;import java.util.*;\npublic class Solution{public static void main(String[]z)throws Exception{Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();int k=sc.nextInt();long[]dp=new long[n];ArrayDeque<Integer>q=new ArrayDeque<>();long best=Long.MIN_VALUE;for(int i=0;i<n;i++){while(!q.isEmpty()&&q.peekFirst()<i-k)q.pollFirst();dp[i]=a[i]+(q.isEmpty()?0:Math.max(0L,dp[q.peekFirst()]));best=Math.max(best,dp[i]);while(!q.isEmpty()&&dp[q.peekLast()]<=dp[i])q.pollLast();q.addLast(i);}System.out.println(best);}}\n`,
    cpp: `#include <stdio.h>\nlong long a[100005],dp[100005];int q[100005];int main(){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d",&k);int h=0,t=0;long long best=-1000000000000000LL;for(int i=0;i<n;i++){while(h<t&&q[h]<i-k)h++;long long add=(h<t&&dp[q[h]]>0)?dp[q[h]]:0;dp[i]=a[i]+add;if(dp[i]>best)best=dp[i];while(h<t&&dp[q[t-1]]<=dp[i])t--;q[t++]=i;}printf("%lld\\n",best);return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],dp[100005];int q[100005];int main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d",&k);int h=0,t=0;long long best=-1000000000000000LL;for(int i=0;i<n;i++){while(h<t&&q[h]<i-k)h++;long long add=(h<t&&dp[q[h]]>0)?dp[q[h]]:0;dp[i]=a[i]+add;if(dp[i]>best)best=dp[i];while(h<t&&dp[q[t-1]]<=dp[i])t--;q[t++]=i;}printf("%lld\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'constrained-subsequence-sum', title: 'Consecutive/Constrained Subsequence Sum',
    description: 'Given an integer array nums and an integer k, return the maximum sum of a non-empty subsequence such that for every two consecutive chosen elements nums[i] and nums[j] (i < j), j - i <= k.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: k.', outputFormat: 'Maximum constrained subsequence sum.', constraints: '1 <= k <= n <= 10^5\n-10^4 <= nums[i] <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('q[0]<i-k', 'False'),
      java: rs.java.replace('q.peekFirst()<i-k', 'false'),
      cpp: rs.cpp.replace('q[h]<i-k', '0'),
      c: rs.c.replace('q[h]<i-k', '0'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[10, 2, 5, 20] sums to 37.', '[-1] is the maximum non-empty subsequence.'],
  }));
}

// 13. construct-the-longest-new-string
{
  const solve = (x, y, z) => (2 * (Math.min(x, y) * 2 + (x !== y ? 1 : 0) + z));
  const cases = [[2, 5, 1], [3, 2, 2], [1, 1, 1], [0, 0, 5], [5, 0, 0], [0, 5, 0], [50, 50, 50], [1, 50, 50]];
  for (let i = 0; i < 12; i++) cases.push([rnd(51), rnd(51), rnd(51)]);
  const rs = {
    python: `import sys\nx,y,z=map(int,sys.stdin.read().split())\nprint(2*(min(x,y)*2+(1 if x!=y else 0)+z))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){Scanner sc=new Scanner(System.in);int x=sc.nextInt(),y=sc.nextInt(),z=sc.nextInt();System.out.println(2*(Math.min(x,y)*2+(x!=y?1:0)+z));}}\n`,
    cpp: `#include <stdio.h>\nint main(){int x,y,z;if(scanf("%d%d%d",&x,&y,&z)!=3)return 0;int m=x<y?x:y;printf("%d\\n",2*(2*m+(x!=y)+z));return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int x,y,z;if(scanf("%d%d%d",&x,&y,&z)!=3)return 0;int m=x<y?x:y;printf("%d\\n",2*(2*m+(x!=y)+z));return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'construct-the-longest-new-string', title: 'Construct the Longest New String',
    description: 'You have x strings "AA", y strings "BB", and z strings "AB". Return the maximum length of a string formed by concatenating some of them without containing "AAA" or "BBB" as a substring.',
    inputFormat: 'Three integers x, y, z.', outputFormat: 'Maximum possible string length.', constraints: '0 <= x, y, z <= 50',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'x!=y', '0', 'miss-extra-aa-or-bb-end'),
    pairs: cases, makeCase: ([x, y, z]) => ({ input: `${x}\n${y}\n${z}\n`, output: solve(x, y, z) }),
    explanations: ['2*(4 + 1 + 1) = 12.', '2*(4 + 1 + 2) = 14.'],
  }));
}

// 14. count-all-possible-routes
{
  const MOD = 1000000007;
  const solve = (loc, s, f, fuel) => {
    const n = loc.length;
    const dp = Array.from({ length: fuel + 1 }, () => Array(n).fill(0));
    dp[fuel][s] = 1;
    for (let fl = fuel; fl >= 0; fl--) {
      for (let i = 0; i < n; i++) if (dp[fl][i]) {
        for (let j = 0; j < n; j++) if (j !== i) {
          const c = Math.abs(loc[i] - loc[j]);
          if (fl >= c) dp[fl - c][j] = (dp[fl - c][j] + dp[fl][i]) % MOD;
        }
      }
    }
    let ans = 0;
    for (let fl = 0; fl <= fuel; fl++) ans = (ans + dp[fl][f]) % MOD;
    return ans;
  };
  const cases = [
    [[2, 3, 6, 8, 4], 1, 3, 5],
    [[4, 3, 1], 1, 0, 6],
    [[5, 2, 1], 0, 2, 3],
    [[1, 2], 0, 0, 10],
    [[1, 10], 0, 1, 5],
  ];
  for (let i = 0; i < 15; i++) {
    const s = new Set();
    while (s.size < 2 + rnd(6)) s.add(1 + rnd(30));
    const loc = [...s];
    cases.push([loc, rnd(loc.length), rnd(loc.length), 1 + rnd(20)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];loc=d[1:1+n];s,f,fuel=d[1+n],d[2+n],d[3+n];M=1000000007\ndp=[[0]*n for _ in range(fuel+1)];dp[fuel][s]=1\nfor fl in range(fuel,-1,-1):\n    for i in range(n):\n        if not dp[fl][i]:continue\n        for j in range(n):\n            if i!=j:\n                c=abs(loc[i]-loc[j])\n                if fl>=c:dp[fl-c][j]=(dp[fl-c][j]+dp[fl][i])%M\nprint(sum(dp[fl][f] for fl in range(fuel+1))%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]loc=new int[n];for(int i=0;i<n;i++)loc[i]=sc.nextInt();int s=sc.nextInt(),f=sc.nextInt(),fuel=sc.nextInt(),M=1000000007;int[][]dp=new int[fuel+1][n];dp[fuel][s]=1;for(int fl=fuel;fl>=0;fl--)for(int i=0;i<n;i++)if(dp[fl][i]>0)for(int j=0;j<n;j++)if(i!=j){int c=Math.abs(loc[i]-loc[j]);if(fl>=c)dp[fl-c][j]=(dp[fl-c][j]+dp[fl][i])%M;}long ans=0;for(int fl=0;fl<=fuel;fl++)ans=(ans+dp[fl][f])%M;System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\nint loc[105],dp[205][105];int main(){int n,s,f,fuel,M=1000000007;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",loc+i);scanf("%d%d%d",&s,&f,&fuel);dp[fuel][s]=1;for(int fl=fuel;fl>=0;fl--)for(int i=0;i<n;i++)if(dp[fl][i])for(int j=0;j<n;j++)if(i!=j){int c=abs(loc[i]-loc[j]);if(fl>=c)dp[fl-c][j]=(dp[fl-c][j]+dp[fl][i])%M;}long long ans=0;for(int fl=0;fl<=fuel;fl++)ans=(ans+dp[fl][f])%M;printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint loc[105],dp[205][105];int main(void){int n,s,f,fuel,M=1000000007;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",loc+i);scanf("%d%d%d",&s,&f,&fuel);dp[fuel][s]=1;for(int fl=fuel;fl>=0;fl--)for(int i=0;i<n;i++)if(dp[fl][i])for(int j=0;j<n;j++)if(i!=j){int c=abs(loc[i]-loc[j]);if(fl>=c)dp[fl-c][j]=(dp[fl-c][j]+dp[fl][i])%M;}long long ans=0;for(int fl=0;fl<=fuel;fl++)ans=(ans+dp[fl][f])%M;printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'count-all-possible-routes', title: 'Count All Possible Routes',
    description: 'Given distinct city locations, start, finish, and fuel, count all possible routes from start to finish (you may revisit cities including finish) modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n locations. Lines 3-5: start, finish, fuel.', outputFormat: 'Number of routes modulo 10^9+7.', constraints: '2 <= n <= 100\n1 <= fuel <= 200',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.memoization', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(dp[fl][f] for fl in range(fuel+1))%M', 'dp[0][f]'),
      java: rs.java.replace('for(int fl=0;fl<=fuel;fl++)ans=(ans+dp[fl][f])%M;', 'ans=dp[0][f];'),
      cpp: rs.cpp.replace('for(int fl=0;fl<=fuel;fl++)ans=(ans+dp[fl][f])%M;', 'ans=dp[0][f];'),
      c: rs.c.replace('for(int fl=0;fl<=fuel;fl++)ans=(ans+dp[fl][f])%M;', 'ans=dp[0][f];'),
    },
    pairs: cases, makeCase: ([loc, s, f, fuel]) => ({ input: `${loc.length}\n${loc.join(' ')}\n${s}\n${f}\n${fuel}\n`, output: solve(loc, s, f, fuel) }),
    explanations: ['4 routes from 1 to 3 with fuel 5.', '5 routes from 1 to 0 with fuel 6.'],
  }));
}

// 15. count-different-palindromic-subsequences
{
  const MOD = 1000000007;
  const solve = (s) => {
    const n = s.length;
    const dp = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) dp[i][i] = 1;
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1;
        if (s[i] === s[j]) {
          let l = i + 1, r = j - 1;
          while (l <= r && s[l] !== s[i]) l++;
          while (l <= r && s[r] !== s[i]) r--;
          if (l > r) dp[i][j] = (2 * dp[i + 1][j - 1] + 2) % MOD;
          else if (l === r) dp[i][j] = (2 * dp[i + 1][j - 1] + 1) % MOD;
          else dp[i][j] = (2 * dp[i + 1][j - 1] - dp[l + 1][r - 1] + MOD) % MOD;
        } else {
          dp[i][j] = (dp[i + 1][j] + dp[i][j - 1] - dp[i + 1][j - 1] + MOD) % MOD;
        }
      }
    }
    return dp[0][n - 1];
  };
  const cases = ['bccb', 'abcdabcdabcdabcdabcdabcdabcdabcddcbadcbadcbadcbadcbadcbadcba', 'a', 'aa', 'aba', 'abba', 'aaaa', 'abab'];
  for (let i = 0; i < 12; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 'abcd'[rnd(4)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);M=1000000007\ndp=[[0]*n for _ in range(n)]\nfor i in range(n):dp[i][i]=1\nfor ln in range(2,n+1):\n    for i in range(n-ln+1):\n        j=i+ln-1\n        if s[i]==s[j]:\n            l,r=i+1,j-1\n            while l<=r and s[l]!=s[i]:l+=1\n            while l<=r and s[r]!=s[i]:r-=1\n            if l>r:dp[i][j]=(2*dp[i+1][j-1]+2)%M\n            elif l==r:dp[i][j]=(2*dp[i+1][j-1]+1)%M\n            else:dp[i][j]=(2*dp[i+1][j-1]-dp[l+1][r-1])%M\n        else:dp[i][j]=(dp[i+1][j]+dp[i][j-1]-dp[i+1][j-1])%M\nprint(dp[0][n-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){String s=new Scanner(System.in).next();int n=s.length(),M=1000000007;long[][]dp=new long[n][n];for(int i=0;i<n;i++)dp[i][i]=1;for(int ln=2;ln<=n;ln++)for(int i=0;i+ln<=n;i++){int j=i+ln-1;if(s.charAt(i)==s.charAt(j)){int l=i+1,r=j-1;while(l<=r&&s.charAt(l)!=s.charAt(i))l++;while(l<=r&&s.charAt(r)!=s.charAt(i))r--;if(l>r)dp[i][j]=(2*dp[i+1][j-1]+2)%M;else if(l==r)dp[i][j]=(2*dp[i+1][j-1]+1)%M;else dp[i][j]=(2*dp[i+1][j-1]-dp[l+1][r-1]+M)%M;}else dp[i][j]=(dp[i+1][j]+dp[i][j-1]-dp[i+1][j-1]+M)%M;}System.out.println(dp[0][n-1]);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s[1005];long long dp[1005][1005];int main(){if(scanf("%1004s",s)!=1)return 0;int n=strlen(s),M=1000000007;for(int i=0;i<n;i++)dp[i][i]=1;for(int ln=2;ln<=n;ln++)for(int i=0;i+ln<=n;i++){int j=i+ln-1;if(s[i]==s[j]){int l=i+1,r=j-1;while(l<=r&&s[l]!=s[i])l++;while(l<=r&&s.charAt(r)!=s[i])r--;`
  };
  rs.cpp = `#include <stdio.h>\n#include <string.h>\nchar s[1005];long long dp[1005][1005];int main(){if(scanf("%1004s",s)!=1)return 0;int n=strlen(s);long long M=1000000007LL;for(int i=0;i<n;i++)dp[i][i]=1;for(int ln=2;ln<=n;ln++)for(int i=0;i+ln<=n;i++){int j=i+ln-1;if(s[i]==s[j]){int l=i+1,r=j-1;while(l<=r&&s[l]!=s[i])l++;while(l<=r&&s[r]!=s[i])r--;if(l>r)dp[i][j]=(2*dp[i+1][j-1]+2)%M;else if(l==r)dp[i][j]=(2*dp[i+1][j-1]+1)%M;else dp[i][j]=(2*dp[i+1][j-1]-dp[l+1][r-1]+M)%M;}else dp[i][j]=(dp[i+1][j]+dp[i][j-1]-dp[i+1][j-1]+M)%M;}printf("%lld\\n",dp[0][n-1]);return 0;}\n`;
  rs.c = `#include <stdio.h>\n#include <string.h>\nchar s[1005];long long dp[1005][1005];int main(void){if(scanf("%1004s",s)!=1)return 0;int n=strlen(s);long long M=1000000007LL;for(int i=0;i<n;i++)dp[i][i]=1;for(int ln=2;ln<=n;ln++)for(int i=0;i+ln<=n;i++){int j=i+ln-1;if(s[i]==s[j]){int l=i+1,r=j-1;while(l<=r&&s[l]!=s[i])l++;while(l<=r&&s[r]!=s[i])r--;if(l>r)dp[i][j]=(2*dp[i+1][j-1]+2)%M;else if(l==r)dp[i][j]=(2*dp[i+1][j-1]+1)%M;else dp[i][j]=(2*dp[i+1][j-1]-dp[l+1][r-1]+M)%M;}else dp[i][j]=(dp[i+1][j]+dp[i][j-1]-dp[i+1][j-1]+M)%M;}printf("%lld\\n",dp[0][n-1]);return 0;}\n`;
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'count-different-palindromic-subsequences', title: 'Count Different Palindromic Subsequences',
    description: 'Given a string s containing characters a..d, return the number of different non-empty palindromic subsequences in s modulo 10^9 + 7.',
    inputFormat: 'Single string s.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, '+2)', '+1)', 'miss-two-char-palindrome'),
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['b, c, bb, cc, bcb, bccb -> 6.', 'Large string modulo 10^9+7.'],
  }));
}

// 16. 01-matrix
{
  const solve = (g) => {
    const r = g.length, c = g[0].length;
    const d = Array.from({ length: r }, () => Array(c).fill(1e9));
    const q = [];
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j] === 0) { d[i][j] = 0; q.push([i, j]); }
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < r && ny >= 0 && ny < c && d[nx][ny] > d[x][y] + 1) {
          d[nx][ny] = d[x][y] + 1; q.push([nx, ny]);
        }
      }
    }
    return d.map(row => row.join(' ')).join('\n');
  };
  const cases = [[[0, 0, 0], [0, 1, 0], [0, 0, 0]], [[0, 0, 0], [0, 1, 0], [1, 1, 1]], [[0]], [[1, 0], [1, 1]]];
  for (let i = 0; i < 16; i++) {
    const r = 2 + rnd(6), c = 2 + rnd(6);
    const g = Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(2)));
    g[0][0] = 0; cases.push(g);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\ndist=[[10**9]*c for _ in range(r)];q=deque()\nfor i in range(r):\n    for j in range(c):\n        if g[i][j]==0:dist[i][j]=0;q.append((i,j))\nwhile q:\n    x,y=q.popleft()\n    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):\n        nx,ny=x+dx,y+dy\n        if 0<=nx<r and 0<=ny<c and dist[nx][ny]>dist[x][y]+1:dist[nx][ny]=dist[x][y]+1;q.append((nx,ny))\nprint('\\n'.join(' '.join(map(str,row)) for row in dist))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]dist=new int[r][c];ArrayDeque<int[]>q=new ArrayDeque<>();for(int i=0;i<r;i++)for(int j=0;j<c;j++){if(sc.nextInt()==0){dist[i][j]=0;q.add(new int[]{i,j});}else dist[i][j]=1000000000;}int[][]dirs={{1,0},{-1,0},{0,1},{0,-1}};while(!q.isEmpty()){int[]p=q.remove();for(int[]d:dirs){int nx=p[0]+d[0],ny=p[1]+d[1];if(nx>=0&&nx<r&&ny>=0&&ny<c&&dist[nx][ny]>dist[p[0]][p[1]]+1){dist[nx][ny]=dist[p[0]][p[1]]+1;q.add(new int[]{nx,ny});}}}StringBuilder sb=new StringBuilder();for(int i=0;i<r;i++){for(int j=0;j<c;j++){if(j>0)sb.append(' ');sb.append(dist[i][j]);}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <stdio.h>\nint dist[10005],qx[10005],qy[10005];int main(){int r,c,h=0,t=0;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){int v;scanf("%d",&v);if(v==0){dist[i*c+j]=0;qx[t]=i;qy[t++]=j;}else dist[i*c+j]=1000000000;}int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};while(h<t){int x=qx[h],y=qy[h++];for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<r&&ny>=0&&ny<c&&dist[nx*c+ny]>dist[x*c+y]+1){dist[nx*c+ny]=dist[x*c+y]+1;qx[t]=nx;qy[t++]=ny;}}}for(int i=0;i<r;i++){for(int j=0;j<c;j++){if(j)putchar(32);printf("%d",dist[i*c+j]);}putchar(10);}return 0;}\n`,
    c: `#include <stdio.h>\nint dist[10005],qx[10005],qy[10005];int main(void){int r,c,h=0,t=0;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){int v;scanf("%d",&v);if(v==0){dist[i*c+j]=0;qx[t]=i;qy[t++]=j;}else dist[i*c+j]=1000000000;}int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};while(h<t){int x=qx[h],y=qy[h++];for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<r&&ny>=0&&ny<c&&dist[nx*c+ny]>dist[x*c+y]+1){dist[nx*c+ny]=dist[x*c+y]+1;qx[t]=nx;qy[t++]=ny;}}}for(int i=0;i<r;i++){for(int j=0;j<c;j++){if(j)putchar(32);printf("%d",dist[i*c+j]);}putchar(10);}return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: '01-matrix', title: '01 Matrix',
    description: 'Given an m x n binary matrix mat, return the distance of the nearest 0 for each cell (Manhattan distance between adjacent cells is 1).',
    inputFormat: 'Line 1: R C. Next R lines: C binary integers.', outputFormat: 'R lines of C space-separated distances.', constraints: '1 <= R * C <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['graph-bfs'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, '>dist[', '<dist[', 'never-relax-bfs-distance'),
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Center 1 has distance 1 to adjacent 0s.', 'Bottom-middle 1 has distance 2 to nearest 0.'],
  }));
}

// 17. as-far-from-land-as-possible
{
  const solve = (g) => {
    const n = g.length, d = Array.from({ length: n }, () => Array(n).fill(-1)), q = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1) { d[i][j] = 0; q.push([i, j]); }
    if (q.length === 0 || q.length === n * n) return -1;
    let ans = 0;
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < n && ny >= 0 && ny < n && d[nx][ny] === -1) {
          d[nx][ny] = d[x][y] + 1; ans = Math.max(ans, d[nx][ny]); q.push([nx, ny]);
        }
      }
    }
    return ans;
  };
  const cases = [[[1, 0, 1], [0, 0, 0], [1, 0, 1]], [[1, 0, 0], [0, 0, 0], [0, 0, 0]], [[0, 0], [0, 0]], [[1, 1], [1, 1]]];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(8);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(4) === 0 ? 1 : 0)));
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[2+i*n:2+(i+1)*n] for i in range(n)]\ndist=[[-1]*n for _ in range(n)];q=deque()\nfor i in range(n):\n    for j in range(n):\n        if g[i][j]==1:dist[i][j]=0;q.append((i,j))\nif not q or len(q)==n*n:print(-1);sys.exit(0)\nans=0\nwhile q:\n    x,y=q.popleft()\n    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):\n        nx,ny=x+dx,y+dy\n        if 0<=nx<n and 0<=ny<n and dist[nx][ny]==-1:dist[nx][ny]=dist[x][y]+1;ans=max(ans,dist[nx][ny]);q.append((nx,ny))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]dist=new int[n][n];ArrayDeque<int[]>q=new ArrayDeque<>();for(int i=0;i<n;i++)for(int j=0;j<n;j++){if(sc.nextInt()==1){dist[i][j]=0;q.add(new int[]{i,j});}else dist[i][j]=-1;}if(q.isEmpty()||q.size()==n*n){System.out.println(-1);return;}int ans=0;int[][]dirs={{1,0},{-1,0},{0,1},{0,-1}};while(!q.isEmpty()){int[]p=q.remove();for(int[]d:dirs){int nx=p[0]+d[0],ny=p[1]+d[1];if(nx>=0&&nx<n&&ny>=0&&ny<n&&dist[nx][ny]==-1){dist[nx][ny]=dist[p[0]][p[1]]+1;ans=Math.max(ans,dist[nx][ny]);q.add(new int[]{nx,ny});}}}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint dist[105][105],qx[10005],qy[10005];int main(){int n,m,h=0,t=0;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int v;scanf("%d",&v);if(v==1){dist[i][j]=0;qx[t]=i;qy[t++]=j;}else dist[i][j]=-1;}if(t==0||t==n*n){puts("-1");return 0;}int ans=0,dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};while(h<t){int x=qx[h],y=qy[h++];for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<n&&ny>=0&&ny<n&&dist[nx][ny]==-1){dist[nx][ny]=dist[x][y]+1;if(dist[nx][ny]>ans)ans=dist[nx][ny];qx[t]=nx;qy[t++]=ny;}}}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint dist[105][105],qx[10005],qy[10005];int main(void){int n,m,h=0,t=0;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int v;scanf("%d",&v);if(v==1){dist[i][j]=0;qx[t]=i;qy[t++]=j;}else dist[i][j]=-1;}if(t==0||t==n*n){puts("-1");return 0;}int ans=0,dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};while(h<t){int x=qx[h],y=qy[h++];for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<n&&ny>=0&&ny<n&&dist[nx][ny]==-1){dist[nx][ny]=dist[x][y]+1;if(dist[nx][ny]>ans)ans=dist[nx][ny];qx[t]=nx;qy[t++]=ny;}}}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'as-far-from-land-as-possible', title: 'As Far from Land as Possible',
    description: 'Given an n x n grid where 0 is water and 1 is land, find a water cell such that its Manhattan distance to the nearest land cell is maximized, or return -1 if no land or water exists.',
    inputFormat: 'Line 1: n n. Next n lines: n binary digits.', outputFormat: 'Maximum distance or -1.', constraints: '1 <= n <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['graph-bfs'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(-1)', 'print(0)'),
      java: rs.java.replace('System.out.println(-1);', 'System.out.println(0);'),
      cpp: rs.cpp.replace('puts("-1");', 'puts("0");'),
      c: rs.c.replace('puts("-1");', 'puts("0");'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Cell (1,1) has distance 2 to nearest land.', 'Cell (2,2) has distance 4 to (0,0).'],
  }));
}

// 18. all-paths-from-source-lead-to-destination
{
  const solve = (n, edges, src, dst) => {
    const g = Array.from({ length: n }, () => []);
    for (const [u, v] of edges) g[u].push(v);
    const st = Array(n).fill(0);
    const dfs = (u) => {
      if (st[u] === 1) return false;
      if (st[u] === 2) return true;
      if (g[u].length === 0) return u === dst;
      st[u] = 1;
      for (const v of g[u]) if (!dfs(v)) return false;
      st[u] = 2;
      return true;
    };
    return dfs(src) ? 'true' : 'false';
  };
  const cases = [
    [3, [[0, 1], [0, 2]], 0, 2],
    [4, [[0, 1], [0, 3], [1, 2], [2, 1]], 0, 3],
    [4, [[0, 1], [0, 2], [1, 3], [2, 3]], 0, 3],
    [2, [[0, 1], [1, 1]], 0, 1],
    [1, [], 0, 0],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(7), m = rnd(12);
    cases.push([n, Array.from({ length: m }, () => [rnd(n), rnd(n)]), 0, n - 1]);
  }
  const rs = {
    python: `import sys\nsys.setrecursionlimit(20000)\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\ng=[[] for _ in range(n)]\nfor _ in range(m):g[next(it)].append(next(it))\nsrc=next(it);dst=next(it);st=[0]*n\ndef dfs(u):\n    if st[u]==1:return False\n    if st[u]==2:return True\n    if not g[u]:return u==dst\n    st[u]=1\n    for v in g[u]:\n        if not dfs(v):return False\n    st[u]=2;return True\nprint('true' if dfs(src) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{static List<Integer>[]g;static int[]st;static int dst;static boolean dfs(int u){if(st[u]==1)return false;if(st[u]==2)return true;if(g[u].isEmpty())return u==dst;st[u]=1;for(int v:g[u])if(!dfs(v))return false;st[u]=2;return true;}@SuppressWarnings("unchecked")public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();g=new List[n];for(int i=0;i<n;i++)g[i]=new ArrayList<>();for(int i=0;i<m;i++)g[sc.nextInt()].add(sc.nextInt());int src=sc.nextInt();dst=sc.nextInt();st=new int[n];System.out.println(dfs(src)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<vector<int>>g;vector<int>st;int dst;\nbool dfs(int u){if(st[u]==1)return false;if(st[u]==2)return true;if(g[u].empty())return u==dst;st[u]=1;for(int v:g[u])if(!dfs(v))return false;st[u]=2;return true;}\nint main(){int n,m,c,src;if(!(cin>>n>>m>>c))return 0;g.assign(n,{});st.assign(n,0);for(int i=0;i<m;i++){int u,v;cin>>u>>v;g[u].push_back(v);}cin>>src>>dst;cout<<(dfs(src)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint head[10005],to[10005],nxt[10005],st[10005],dst,ec;\nint dfs(int u){if(st[u]==1)return 0;if(st[u]==2)return 1;if(head[u]==-1)return u==dst;st[u]=1;for(int e=head[u];e!=-1;e=nxt[e])if(!dfs(to[e]))return 0;st[u]=2;return 1;}\nint main(void){int n,m,c,src;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++)head[i]=-1;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);to[ec]=v;nxt[ec]=head[u];head[u]=ec++;}scanf("%d%d",&src,&dst);puts(dfs(src)?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'all-paths-from-source-lead-to-destination', title: 'All Paths from Source Lead to Destination',
    description: 'Given a directed graph with n nodes, edges, source, and destination, return true if all paths starting from source eventually end at destination (with no cycles or dead-ends elsewhere).',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v. Then source and destination.', outputFormat: 'true or false.', constraints: '1 <= n <= 10^4\n0 <= m <= 10^4',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.dag', patternIds: ['graph-dfs'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'st[u]==1', '0', 'miss-cycle-detection'),
    pairs: cases, makeCase: ([n, es, s, d]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}${s}\n${d}\n`,
      output: solve(n, es, s, d),
    }),
    explanations: ['Path 0->1 gets stuck at 1 != 2.', 'Node 1-2 cycle prevents reaching 3.'],
  }));
}

// 19. amount-of-new-area-painted-each-day
{
  const solve = (paint) => {
    const mx = 50005;
    const p = Array.from({ length: mx }, (_, i) => i);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    const out = [];
    for (const [s, e] of paint) {
      let cur = find(s), cnt = 0;
      while (cur < e) {
        cnt++;
        p[cur] = find(cur + 1);
        cur = p[cur];
      }
      out.push(cnt);
    }
    return out.join(' ');
  };
  const cases = [[[1, 4], [4, 7], [5, 8]], [[1, 4], [5, 8], [4, 7]], [[1, 5], [2, 4]], [[0, 10], [0, 10]], [[1, 2], [2, 3], [3, 4]]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10);
    cases.push(Array.from({ length: n }, () => { const a = rnd(30); return [a, a + 1 + rnd(15)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=list(range(50005))\ndef find(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nout=[]\nfor i in range(n):\n    s,e=d[2+2*i],d[3+2*i];cur=find(s);cnt=0\n    while cur<e:cnt+=1;p[cur]=find(cur+1);cur=p[cur]\n    out.append(str(cnt))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p=new int[50005];static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();for(int i=0;i<50005;i++)p[i]=i;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int s=sc.nextInt(),e=sc.nextInt(),cur=find(s),cnt=0;while(cur<e){cnt++;p[cur]=find(cur+1);cur=p[cur];}if(i>0)sb.append(' ');sb.append(cnt);}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nint p[50005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<50005;i++)p[i]=i;for(int i=0;i<n;i++){int s,e;scanf("%d%d",&s,&e);int cur=find(s),cnt=0;while(cur<e){cnt++;p[cur]=find(cur+1);cur=p[cur];}if(i)putchar(32);printf("%d",cnt);}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint p[50005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<50005;i++)p[i]=i;for(int i=0;i<n;i++){int s,e;scanf("%d%d",&s,&e);int cur=find(s),cnt=0;while(cur<e){cnt++;p[cur]=find(cur+1);cur=p[cur];}if(i)putchar(32);printf("%d",cnt);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'amount-of-new-area-painted-each-day', title: 'Amount of New Area Painted Each Day',
    description: 'Given paint[i] = [start_i, end_i] representing the interval painted on day i, return an array where answer[i] is the amount of new area painted on day i.',
    inputFormat: 'Line 1: n 2. Next n lines: start end.', outputFormat: 'n space-separated integers.', constraints: '1 <= n <= 10^5\n0 <= start < end <= 5 * 10^4',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.range-updates', patternIds: ['range-sum'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while cur<e:cnt+=1;p[cur]=find(cur+1);cur=p[cur]', 'cnt=e-s'),
      java: rs.java.replace('while(cur<e){cnt++;p[cur]=find(cur+1);cur=p[cur];}', 'cnt=e-s;'),
      cpp: rs.cpp.replace('while(cur<e){cnt++;p[cur]=find(cur+1);cur=p[cur];}', 'cnt=e-s;'),
      c: rs.c.replace('while(cur<e){cnt++;p[cur]=find(cur+1);cur=p[cur];}', 'cnt=e-s;'),
    },
    pairs: cases, makeCase: (pts) => ({ input: `${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: solve(pts) }),
    explanations: ['[1,4) paints 3, [4,7) paints 3, [5,8) paints 1 new unit.', 'Day 2 fills the remaining [4,5).'],
  }));
}

// 20. bricks-falling-when-hit
{
  const solve = (grid, hits) => {
    const r = grid.length, c = grid[0].length;
    const g = grid.map(row => [...row]);
    for (const [x, y] of hits) g[x][y] = 0;
    const N = r * c;
    const p = Array.from({ length: N + 1 }, (_, i) => i);
    const sz = Array(N + 1).fill(1);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    const unite = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) { p[ra] = rb; sz[rb] += sz[ra]; }
    };
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j] === 1) {
      if (i === 0) unite(i * c + j, N);
      if (i > 0 && g[i - 1][j] === 1) unite(i * c + j, (i - 1) * c + j);
      if (j > 0 && g[i][j - 1] === 1) unite(i * c + j, i * c + j - 1);
    }
    const ans = Array(hits.length).fill(0);
    for (let k = hits.length - 1; k >= 0; k--) {
      const [x, y] = hits[k];
      if (grid[x][y] === 0) continue;
      const prev = sz[find(N)];
      g[x][y] = 1;
      if (x === 0) unite(x * c + y, N);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] === 1) unite(x * c + y, nx * c + ny);
      }
      const cur = sz[find(N)];
      ans[k] = Math.max(0, cur - prev - 1);
    }
    return ans.join(' ');
  };
  const cases = [
    [[[1, 0, 0, 0], [1, 1, 1, 0]], [[1, 0]]],
    [[[1, 0, 0, 0], [1, 1, 0, 0]], [[1, 1], [1, 0]]],
    [[[1, 1, 1], [0, 1, 0], [0, 0, 0]], [[0, 2], [2, 0], [0, 1], [1, 2]]],
    [[[1, 1], [1, 1]], [[0, 0], [0, 1]]],
    [[[0, 1], [0, 1]], [[0, 1]]],
  ];
  for (let i = 0; i < 15; i++) {
    const r = 2 + rnd(4), c = 2 + rnd(4), h = 1 + rnd(3);
    const g = Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(2)));
    const hs = Array.from({ length: h }, () => [rnd(r), rnd(c)]);
    cases.push([g, hs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);r=next(it);c=next(it)\ngrid=[[next(it) for _ in range(c)] for _ in range(r)]\nh=next(it);next(it)\nhits=[(next(it),next(it)) for _ in range(h)]\ng=[row[:] for row in grid]\nfor x,y in hits:g[x][y]=0\nN=r*c;p=list(range(N+1));sz=[1]*(N+1)\ndef find(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\ndef unite(a,b):\n    ra,rb=find(a),find(b)\n    if ra!=rb:p[ra]=rb;sz[rb]+=sz[ra]\nfor i in range(r):\n    for j in range(c):\n        if g[i][j]:\n            if i==0:unite(i*c+j,N)\n            if i and g[i-1][j]:unite(i*c+j,(i-1)*c+j)\n            if j and g[i][j-1]:unite(i*c+j,i*c+j-1)\nans=[0]*h\nfor k in range(h-1,-1,-1):\n    x,y=hits[k]\n    if grid[x][y]==0:continue\n    prev=sz[find(N)];g[x][y]=1\n    if x==0:unite(x*c+y,N)\n    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):\n        nx,ny=x+dx,y+dy\n        if 0<=nx<r and 0<=ny<c and g[nx][ny]:unite(x*c+y,nx*c+ny)\n    ans[k]=max(0,sz[find(N)]-prev-1)\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p,sz;static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}static void unite(int a,int b){int ra=find(a),rb=find(b);if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];}}public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]grid=new int[r][c],g=new int[r][c];for(int i=0;i<r;i++)for(int j=0;j<c;j++){grid[i][j]=sc.nextInt();g[i][j]=grid[i][j];}int h=sc.nextInt();sc.nextInt();int[][]hits=new int[h][2];for(int i=0;i<h;i++){hits[i][0]=sc.nextInt();hits[i][1]=sc.nextInt();g[hits[i][0]][hits[i][1]]=0;}int N=r*c;p=new int[N+1];sz=new int[N+1];for(int i=0;i<=N;i++){p[i]=i;sz[i]=1;}for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]==1){if(i==0)unite(i*c+j,N);if(i>0&&g[i-1][j]==1)unite(i*c+j,(i-1)*c+j);if(j>0&&g[i][j-1]==1)unite(i*c+j,i*c+j-1);}int[]ans=new int[h];int[][]dirs={{1,0},{-1,0},{0,1},{0,-1}};for(int k=h-1;k>=0;k--){int x=hits[k][0],y=hits[k][1];if(grid[x][y]==0)continue;int prev=sz[find(N)];g[x][y]=1;if(x==0)unite(x*c+y,N);for(int[]d:dirs){int nx=x+d[0],ny=y+d[1];if(nx>=0&&nx<r&&ny>=0&&ny<c&&g[nx][ny]==1)unite(x*c+y,nx*c+ny);}ans[k]=Math.max(0,sz[find(N)]-prev-1);}StringBuilder sb=new StringBuilder();for(int i=0;i<h;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nint grid[205][205],g[205][205],hx[40005],hy[40005],ans[40005],p[40005],sz[40005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}void unite(int a,int b){int ra=find(a),rb=find(b);if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];}}int main(){int r,c,h,cols;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&grid[i][j]);g[i][j]=grid[i][j];}scanf("%d%d",&h,&cols);for(int i=0;i<h;i++){scanf("%d%d",&hx[i],&hy[i]);g[hx[i]][hy[i]]=0;}int N=r*c;for(int i=0;i<=N;i++){p[i]=i;sz[i]=1;}for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]==1){if(i==0)unite(i*c+j,N);if(i>0&&g[i-1][j]==1)unite(i*c+j,(i-1)*c+j);if(j>0&&g[i][j-1]==1)unite(i*c+j,i*c+j-1);}int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};for(int k=h-1;k>=0;k--){int x=hx[k],y=hy[k];if(grid[x][y]==0){ans[k]=0;continue;}int prev=sz[find(N)];g[x][y]=1;if(x==0)unite(x*c+y,N);for(int d=0;d<4;d++){int nx=x+dx[d],ny=y+dy[d];if(nx>=0&&nx<r&&ny>=0&&ny<c&&g[nx][ny]==1)unite(x*c+y,nx*c+ny);}int diff=sz[find(N)]-prev-1;ans[k]=diff>0?diff:0;}for(int i=0;i<h;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint grid[205][205],g[205][205],hx[40005],hy[40005],ans[40005],p[40005],sz[40005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}void unite(int a,int b){int ra=find(a),rb=find(b);if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];}}int main(void){int r,c,h,cols;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&grid[i][j]);g[i][j]=grid[i][j];}scanf("%d%d",&h,&cols);for(int i=0;i<h;i++){scanf("%d%d",&hx[i],&hy[i]);g[hx[i]][hy[i]]=0;}int N=r*c;for(int i=0;i<=N;i++){p[i]=i;sz[i]=1;}for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]==1){if(i==0)unite(i*c+j,N);if(i>0&&g[i-1][j]==1)unite(i*c+j,(i-1)*c+j);if(j>0&&g[i][j-1]==1)unite(i*c+j,i*c+j-1);}int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};for(int k=h-1;k>=0;k--){int x=hx[k],y=hy[k];if(grid[x][y]==0){ans[k]=0;continue;}int prev=sz[find(N)];g[x][y]=1;if(x==0)unite(x*c+y,N);for(int d=0;d<4;d++){int nx=x+dx[d],ny=y+dy[d];if(nx>=0&&nx<r&&ny>=0&&ny<c&&g[nx][ny]==1)unite(x*c+y,nx*c+ny);}int diff=sz[find(N)]-prev-1;ans[k]=diff>0?diff:0;}for(int i=0;i<h;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch11B.push(buildAdvSpec({
    slug: 'bricks-falling-when-hit', title: 'Bricks Falling When Hit',
    description: 'Given an m x n binary grid of bricks (1 = brick, 0 = empty) and hits [row, col], return an array where answer[i] is the number of bricks that fall after hit i (bricks connected to row 0 or other stable bricks do not fall).',
    inputFormat: 'Line 1: R C. Next R lines: C binary integers. Then H 2 and H hit coordinates.', outputFormat: 'H space-separated integers.', constraints: '1 <= R, C <= 200\n1 <= H <= 4 * 10^4',
    primaryTopicId: 'dsu', subtopicId: 'dsu.dynamic-components', patternIds: ['union-rank'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-prev-1', '-prev'),
      java: rs.java.replace('-prev-1', '-prev'),
      cpp: rs.cpp.replace('-prev-1', '-prev'),
      c: rs.c.replace('-prev-1', '-prev'),
    },
    pairs: cases, makeCase: ([g, hs]) => ({
      input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n${hs.length} 2\n${hs.map(h => h.join(' ')).join('\n')}\n`,
      output: solve(g, hs),
    }),
    explanations: ['Hitting (1,0) drops 2 bricks at (1,1) and (1,2).', 'Both hits drop 0 bricks.'],
  }));
}

module.exports = { advancedLegacyRepairBatch11B };
