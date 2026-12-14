const { buildIntSpec } = require('./intermediateLegacyRepairBatch14F.v1');
const intermediateLegacyRepairBatch15B = [];
const originFile = 'intermediateLegacyRepairBatch15B.v1.js';
let seed = 15022027;
const rand = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n);

// Brute-force the armor placement for generated cases, independent of the references.
{
  const oracle = (a, armor) => Math.min(...a.map((_, used) => {
    let health = 1, spent = 0;
    for (let i = 0; i < a.length; i++) {
      spent += a[i] - (i === used ? Math.min(a[i], armor) : 0);
      health = Math.max(health, spent + 1);
    }
    return health;
  }));
  const pairs = [[[2,7,4,3],4],[[2,5,3,4],7],[[3,3,3],0],[[0],0],[[100000],100000],[[0,0,0],5]];
  for (let i=0;i<18;i++) pairs.push([Array.from({length:1+rand(12)},()=>rand(40)),rand(45)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];armor=d[1+n];print(1+sum(a)-min(armor,max(a)))\n`,
    java: `import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt();long sum=0,mx=0;for(int i=0;i<n;i++){long x=s.nextLong();sum+=x;mx=Math.max(mx,x);}long armor=s.nextLong();System.out.println(1+sum-Math.min(armor,mx));}}`,
    cpp: `#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;long long sum=0,mx=0,x,armor;for(int i=0;i<n;i++){cin>>x;sum+=x;mx=max(mx,x);}cin>>armor;cout<<1+sum-min(armor,mx)<<'\\n';}`,
    c: `#include <stdio.h>\nint main(){int n;scanf("%d",&n);long long sum=0,mx=0,x,armor;for(int i=0;i<n;i++){scanf("%lld",&x);sum+=x;if(x>mx)mx=x;}scanf("%lld",&armor);printf("%lld\\n",1+sum-(armor<mx?armor:mx));}`,
  };
  intermediateLegacyRepairBatch15B.push(buildIntSpec({slug:'minimum-health-to-beat-game',title:'Minimum Health to Beat Game',
    description:'Complete n levels in order. Level i costs damage[i] health. Once during the game you may block up to armor damage from one level. Health must remain strictly positive after every level. Print the smallest starting health that allows completion.',
    inputFormat:'Line 1 contains n. Line 2 contains n damage values. Line 3 contains armor.',outputFormat:'Print one positive integer.',
    constraints:['1 <= n <= 100000','0 <= damage[i] <= 100000','0 <= armor <= 100000'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:5,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('max(a)','min(a)'),java:rs.java.replace('Math.max(mx,x)','Math.min(mx,x)'),cpp:rs.cpp.replace('max(mx,x)','min(mx,x)'),c:rs.c.replace('if(x>mx)mx=x','if(x<mx)mx=x')},
    pairs,makeCase:([a,armor])=>({input:`${a.length}\n${a.join(' ')}\n${armor}\n`,output:oracle(a,armor)}),
    explanations:['Block 4 damage to need 13 starting health.','Block the level that deals 5 damage to need 10 health.'],originFile,
  }));
}

// Enumerate possible extra initial experience for small random cases; energy has a direct lower bound.
{
  const oracle = (initialEnergy, initialExperience, energy, experience) => {
    const needEnergy = Math.max(0,energy.reduce((p,x)=>p+x,0)+1-initialEnergy);
    for(let extra=0;extra<=1000;extra++){
      let current=initialExperience+extra,ok=true;
      for(let i=0;i<energy.length;i++){
        if(current<=experience[i]){ok=false;break;}
        current+=experience[i];
      }
      if(ok)return needEnergy+extra;
    }
    throw new Error('Oracle bound exceeded');
  };
  const pairs = [[5,3,[1,4,3,2],[2,6,3,1]],[2,4,[1],[3]],[1,1,[1],[1]],[100,100,[1,1],[1,1]],[1,1,[100],[100]]];
  for(let i=0;i<18;i++){const n=1+rand(8);pairs.push([1+rand(20),1+rand(20),Array.from({length:n},()=>1+rand(20)),Array.from({length:n},()=>1+rand(20))]);}
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));ie,ix=d[:2];n=d[2];energy=d[3:3+n];m=d[3+n];experience=d[4+n:4+n+m];need=max(0,sum(energy)+1-ie);cur=ix\nfor v in experience:\n    if cur<=v:need+=v+1-cur;cur=v+1\n    cur+=v\nprint(need)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);long ie=s.nextLong(),cur=s.nextLong();int n=s.nextInt();int[]e=new int[n];long sum=0;for(int i=0;i<n;i++){e[i]=s.nextInt();sum+=e[i];}int m=s.nextInt();long need=Math.max(0,sum+1-ie);for(int i=0;i<m;i++){long v=s.nextLong();if(cur<=v){need+=v+1-cur;cur=v+1;}cur+=v;}System.out.println(need);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){long long ie,cur,sum=0,v,need;int n,m;cin>>ie>>cur>>n;for(int i=0;i<n;i++){cin>>v;sum+=v;}cin>>m;need=max(0LL,sum+1-ie);for(int i=0;i<m;i++){cin>>v;if(cur<=v){need+=v+1-cur;cur=v+1;}cur+=v;}cout<<need<<'\\n';}`,
    c:`#include <stdio.h>\nint main(){long long ie,cur,sum=0,v,need;int n,m;scanf("%lld%lld%d",&ie,&cur,&n);for(int i=0;i<n;i++){scanf("%lld",&v);sum+=v;}scanf("%d",&m);need=sum+1-ie;if(need<0)need=0;for(int i=0;i<m;i++){scanf("%lld",&v);if(cur<=v){need+=v+1-cur;cur=v+1;}cur+=v;}printf("%lld\\n",need);}`,
  };
  intermediateLegacyRepairBatch15B.push(buildIntSpec({slug:'minimum-hours-of-training-to-win-a-competition',title:'Minimum Hours of Training to Win a Competition',
    description:'Before facing n opponents in order, each training hour increases initial energy or initial experience by one. To defeat opponent i, current energy and experience must each be strictly greater than energy[i] and experience[i]. Afterward energy decreases by energy[i] and experience increases by experience[i]. Print the minimum training hours to defeat all opponents.',
    inputFormat:'Line 1 contains initialEnergy. Line 2 contains initialExperience. Line 3 contains n. Line 4 contains n energy values. Line 5 contains n. Line 6 contains n experience values.',outputFormat:'Print one nonnegative integer.',
    constraints:['1 <= n <= 100','1 <= initialEnergy,initialExperience,energy[i],experience[i] <= 100'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:4,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('sum(energy)+1-ie','sum(energy)-ie'),java:rs.java.replace('sum+1-ie','sum-ie'),cpp:rs.cpp.replace('sum+1-ie','sum-ie'),c:rs.c.replace('sum+1-ie','sum-ie')},
    pairs,makeCase:([ie,ix,e,x])=>({input:`${ie}\n${ix}\n${e.length}\n${e.join(' ')}\n${x.length}\n${x.join(' ')}\n`,output:oracle(ie,ix,e,x)}),
    explanations:['Six energy hours and two experience hours suffice.','The initial values already beat the sole opponent.'],originFile,
  }));
}

// Exhaustive assignment of distinct target values for tiny arrays is unnecessary: the oracle scans
// occupied integer slots, while the references sort first.
{
  const oracle = a => {const used=new Set();let moves=0;for(const x of a){let y=x;while(used.has(y))y++;used.add(y);moves+=y-x;}return moves;};
  const pairs=[[1,2,2],[3,2,1,2,1,7],[0],[0,0,0,0],[4,4,4,4,4],[1,0,1,0,1]];
  for(let i=0;i<18;i++)pairs.push(Array.from({length:1+rand(14)},()=>rand(12)));
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));a=sorted(d[1:1+d[0]]);last=-1;ans=0\nfor x in a:\n    y=max(x,last+1);ans+=y-x;last=y\nprint(ans)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=s.nextInt();Arrays.sort(a);long ans=0,last=-1;for(int x:a){long y=Math.max(x,last+1);ans+=y-x;last=y;}System.out.println(ans);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;vector<int>a(n);for(int&x:a)cin>>x;sort(a.begin(),a.end());long long ans=0,last=-1;for(int x:a){long long y=max((long long)x,last+1);ans+=y-x;last=y;}cout<<ans<<'\\n';}`,
    c:`#include <stdio.h>\n#include <stdlib.h>\nint a[100005];int cmp(const void*x,const void*y){int p=*(const int*)x,q=*(const int*)y;return (p>q)-(p<q);}int main(){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&a[i]);qsort(a,n,sizeof(int),cmp);long long ans=0,last=-1;for(int i=0;i<n;i++){long long y=a[i]>last+1?a[i]:last+1;ans+=y-a[i];last=y;}printf("%lld\\n",ans);}`,
  };
  intermediateLegacyRepairBatch15B.push(buildIntSpec({slug:'minimum-increment-to-make-array-unique',title:'Minimum Increment to Make Array Unique',
    description:'In one move, increase one array element by one. Find the minimum number of moves needed to make every element distinct.',
    inputFormat:'Line 1 contains n. Line 2 contains n integers.',outputFormat:'Print one nonnegative integer.',
    constraints:['1 <= n <= 100000','0 <= nums[i] <= 100000','The answer fits in a 32-bit signed integer'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:5,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('last+1','last'),java:rs.java.replace('last+1','last'),cpp:rs.cpp.replace('last+1','last'),c:rs.c.replace('?a[i]:last+1','?a[i]:last')},
    pairs,makeCase:a=>({input:`${a.length}\n${a.join(' ')}\n`,output:oracle(a)}),
    explanations:['Increment one of the two 2 values to 3.','Six increments are necessary to make all six values distinct.'],originFile,
  }));
}

const intermediateLegacyRepairBatch15BRetry = intermediateLegacyRepairBatch15B.filter(q => q.slug === 'minimum-increment-to-make-array-unique');
module.exports = { intermediateLegacyRepairBatch15B, intermediateLegacyRepairBatch15BRetry };
