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
    originReference: `batches/intermediateLegacyRepairBatch10A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch10A.v1.js#${slug}`,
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


// Small cases use enumeration of every possible initial value, independently of prefix extrema.
function brute(d, lower, upper) {
  let count=0;
  for(let start=lower;start<=upper;start++) {
    let value=start, ok=true;
    for(const delta of d) { value+=delta; if(value<lower||value>upper){ok=false;break;} }
    if(ok) count++;
  }
  return count;
}
const rows=[[[1,-3,4],1,6],[[3,-4,5,1,-2],-4,5],[[4,-7,2],3,6],[[0],0,0],[[1],0,1],[[2],0,1],[[-1],-1,0],[[0,0],-3,3]];
let seed=9217;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
for(let i=0;i<24;i++){const d=Array.from({length:1+rand(12)},()=>rand(9)-4);let l=rand(9)-8;rows.push([d,l,l+rand(16)]);}
const pairs=rows.map(([d,l,u])=>[d,l,u,brute(d,l,u)]);
// Closed-form cases: constant sequence; excursion beyond range; alternating endpoints.
pairs.push([Array(100000).fill(0),-100000,100000,200001]);
pairs.push([Array(100000).fill(100000),-100000,100000,0]);
pairs.push([Array(100000).fill(-100000),-100000,100000,0]);
pairs.push([Array.from({length:100000},(_,i)=>i%2?-100000:100000),-100000,100000,100001]);
const referenceSolutions={
python: `import sys
a=list(map(int,sys.stdin.buffer.read().split()))
n=a[0]; p=lo=hi=0
for d in a[1:n+1]:
 p+=d; lo=min(lo,p); hi=max(hi,p)
l,u=a[n+1:n+3]
print(max(0,u-l-(hi-lo)+1))
`,
java: `import java.util.*; public class Solution { public static void main(String[] args){Scanner s=new Scanner(System.in);int n=s.nextInt();long p=0,lo=0,hi=0;for(int i=0;i<n;i++){p+=s.nextLong();lo=Math.min(lo,p);hi=Math.max(hi,p);}long l=s.nextLong(),u=s.nextLong();System.out.println(Math.max(0,u-l-(hi-lo)+1));}}`,
cpp: `#include <iostream>
#include <algorithm>
using namespace std;int main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;cin>>n;long long p=0,lo=0,hi=0,d,l,u;while(n--){cin>>d;p+=d;lo=min(lo,p);hi=max(hi,p);}cin>>l>>u;cout<<max(0LL,u-l-(hi-lo)+1)<<'\\n';}`,
c: `#include <stdio.h>
int main(void){int n;scanf("%d",&n);long long p=0,lo=0,hi=0,d,l,u;while(n--){scanf("%lld",&d);p+=d;if(p<lo)lo=p;if(p>hi)hi=p;}scanf("%lld%lld",&l,&u);long long ans=u-l-(hi-lo)+1;printf("%lld\\n",ans>0?ans:0);return 0;}`
};
const extraWrongSolutions={};
for(const [lang,code] of Object.entries(referenceSolutions)) {
 extraWrongSolutions[lang]=[{name:'omit-inclusive-endpoint',code:code.replace('(hi-lo)+1','(hi-lo)')}];
}
const intermediateLegacyRepairBatch10A=[buildSpec({
slug:'count-the-hidden-sequences',title:'Count the Hidden Sequences',
description:'Given n consecutive differences, count integer sequences hidden of length n+1 such that hidden[i+1]-hidden[i]=differences[i] and every value is in the inclusive interval [lower, upper]. Print zero if none exist. Use O(n) time; prefix sums require 64-bit arithmetic.',
inputFormat:'First line: n. Second line: n space-separated differences. Third line: lower. Fourth line: upper.',
outputFormat:'Print the number of valid hidden sequences.',
constraints:['1 <= n <= 100000','-100000 <= differences[i] <= 100000','-100000 <= lower <= upper <= 100000'],
primaryTopicId:'prefix-sums',subtopicId:'prefix-sums.prefix-array',patternIds:['prefix-suffix'],
referenceSolutions,extraWrongSolutions,pairs,
makeCase:([d,l,u,answer])=>({input:d.length+'\n'+d.join(' ')+'\n'+l+'\n'+u+'\n',output:String(answer)}),
explanations:['The two sequences begin at 3 and 4.','The four sequences begin at -3, -2, -1 and 0.'],
hints:['Express each value as the initial value plus a prefix sum.','Intersect the permitted intervals for the initial value, including the zero prefix.']
})];
module.exports={intermediateLegacyRepairBatch10A};
