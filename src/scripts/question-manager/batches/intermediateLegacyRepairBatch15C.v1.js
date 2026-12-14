const { buildIntSpec } = require('./intermediateLegacyRepairBatch14F.v1');
const intermediateLegacyRepairBatch15C = [];
const originFile = 'intermediateLegacyRepairBatch15C.v1.js';
let seed = 15032027;
const rand = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n);

// Check every task order for the small generated cases.
{
  const oracle = tasks => {
    let best = Infinity;
    const search = (mask, spent, need) => {
      if (mask === (1 << tasks.length) - 1) { best = Math.min(best, need); return; }
      for (let i = 0; i < tasks.length; i++) if (!(mask & (1 << i))) {
        const [actual, minimum] = tasks[i];
        search(mask | (1 << i), spent + actual, Math.max(need, spent + minimum));
      }
    };
    search(0, 0, 0);
    return best;
  };
  const pairs = [[[1,2],[2,4],[4,8]],[[1,3],[2,4],[10,11],[10,12],[8,9]],[[1,7],[2,8],[3,9],[4,10],[5,11],[6,12]],[[1,1]],[[1,10],[9,9]],[[10,10],[1,2]]];
  for (let i=0;i<16;i++) pairs.push(Array.from({length:1+rand(7)},()=>{const actual=1+rand(15);return [actual,actual+rand(15)];}));
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];c=d[1];a=[(d[2+i*c],d[3+i*c]) for i in range(n)];a.sort(key=lambda p:p[1]-p[0],reverse=True);spent=need=0\nfor actual,minimum in a:\n    need=max(need,spent+minimum);spent+=actual\nprint(need)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt(),c=s.nextInt();long[][]a=new long[n][2];for(int i=0;i<n;i++)for(int j=0;j<c;j++){long v=s.nextLong();if(j<2)a[i][j]=v;}Arrays.sort(a,(x,y)->Long.compare(y[1]-y[0],x[1]-x[0]));long spent=0,need=0;for(long[]t:a){need=Math.max(need,spent+t[1]);spent+=t[0];}System.out.println(need);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n,c;cin>>n>>c;vector<pair<long long,long long>>a(n);for(auto &p:a){cin>>p.first>>p.second;}sort(a.begin(),a.end(),[](auto x,auto y){return x.second-x.first>y.second-y.first;});long long spent=0,need=0;for(auto [actual,minimum]:a){need=max(need,spent+minimum);spent+=actual;}cout<<need<<'\\n';}`,
    c:`#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long a,m;}Task;Task t[100005];int cmp(const void*x,const void*y){const Task*p=x,*q=y;long long u=p->m-p->a,v=q->m-q->a;return (u<v)-(u>v);}int main(){int n,c;scanf("%d%d",&n,&c);for(int i=0;i<n;i++)scanf("%lld%lld",&t[i].a,&t[i].m);qsort(t,n,sizeof(Task),cmp);long long spent=0,need=0;for(int i=0;i<n;i++){long long v=spent+t[i].m;if(v>need)need=v;spent+=t[i].a;}printf("%lld\\n",need);}`,
  };
  intermediateLegacyRepairBatch15C.push(buildIntSpec({slug:'minimum-initial-energy-to-finish-tasks',title:'Minimum Initial Energy to Finish Tasks',
    description:'Each task has an actual energy cost and a minimum energy needed before it starts. You may complete the tasks in any order. Find the least starting energy that lets you complete every task.',
    inputFormat:'Line 1 contains n and 2. Each of the following n lines contains actual and minimum for one task.',outputFormat:'Print one integer.',
    constraints:['1 <= n <= 100000','1 <= actual[i] <= minimum[i] <= 10000'],
    primaryTopicId:'greedy',subtopicId:'greedy.resource-allocation',difficultyScore:8,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('reverse=True','reverse=False'),java:rs.java.replace('y[1]-y[0],x[1]-x[0]','x[1]-x[0],y[1]-y[0]'),cpp:rs.cpp.replace('x.second-x.first>y.second-y.first','x.second-x.first<y.second-y.first'),c:rs.c.replace('(u<v)-(u>v)','(u>v)-(u<v)')},
    pairs,makeCase:tasks=>({input:`${tasks.length} 2\n${tasks.map(x=>x.join(' ')).join('\n')}\n`,output:oracle(tasks)}),
    explanations:['An optimal order needs 8 starting energy.','An optimal order needs 32 starting energy.'],originFile,
  }));
}

// DP over generated strings: try all balanced supersequences up to the first feasible length.
{
  const oracle = s => {
    const memo=new Map();
    const solve=(i,open,pending)=>{
      const key=`${i},${open},${pending}`;if(memo.has(key))return memo.get(key);
      if(i===s.length)return open*2+pending;
      let ans=Infinity;
      if(s[i]==='('){
        ans=Math.min(ans,(pending?1:0)+solve(i+1,open+1,0));
      }else if(pending){
        ans=solve(i+1,open,0);
      }else{
        ans=Math.min(ans,open>0?solve(i+1,open-1,1):Infinity,1+solve(i+1,open,1));
      }
      memo.set(key,ans);return ans;
    };
    return solve(0,0,0);
  };
  const pairs=['(()))','())','))())(','(',')','))','()','(((', '))))', '()()','(()','())())'];
  for(let i=0;i<15;i++)pairs.push(Array.from({length:1+rand(13)},()=>rand(2)?'(':')').join(''));
  const rs={
    python:`import sys\ns=sys.stdin.read().strip().replace('"','').replace('&quot;','');ans=need=0\nfor ch in s:\n    if ch=='(':\n        if need%2:ans+=1;need-=1\n        need+=2\n    else:\n        need-=1\n        if need<0:ans+=1;need=1\nprint(ans+need)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\\"","").replace("&quot;","");int ans=0,need=0;for(char ch:s.toCharArray()){if(ch=='('){if(need%2!=0){ans++;need--;}need+=2;}else{need--;if(need<0){ans++;need=1;}}}System.out.println(ans+need);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){string s;cin>>s;int ans=0,need=0;for(char ch:s){if(ch=='('){if(need%2){ans++;need--;}need+=2;}else if(ch==')'){need--;if(need<0){ans++;need=1;}}}cout<<ans+need<<'\\n';}`,
    c:`#include <stdio.h>\nchar s[100005];int main(){scanf("%100004s",s);int ans=0,need=0;for(int i=0;s[i];i++){char ch=s[i];if(ch=='('){if(need%2){ans++;need--;}need+=2;}else if(ch==')'){need--;if(need<0){ans++;need=1;}}}printf("%d\\n",ans+need);}`,
  };
  intermediateLegacyRepairBatch15C.push(buildIntSpec({slug:'minimum-insertions-to-balance-a-parentheses-string',title:'Minimum Insertions to Balance a Parentheses String',
    description:'A balanced string pairs every opening parenthesis with two consecutive closing parentheses after it. Insert opening or closing parentheses anywhere to make the given string balanced. Print the fewest insertions needed.',
    inputFormat:'One nonempty string of opening and closing parentheses. Quotes are not part of the input.',outputFormat:'Print one nonnegative integer.',
    constraints:['1 <= s.length <= 100000','s contains only ( and )'],
    primaryTopicId:'stack-queue',subtopicId:'stack-queue.monotonic-stack',difficultyScore:5,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('need+=2','need+=1'),java:rs.java.replace('need+=2','need+=1'),cpp:rs.cpp.replace('need+=2','need+=1'),c:rs.c.replace('need+=2','need+=1')},
    pairs,makeCase:s=>({input:`${s}\n`,output:oracle(s)}),explanations:['One closing parenthesis must be inserted.','The string is already balanced.'],originFile,
  }));
}

module.exports = { intermediateLegacyRepairBatch15C };
