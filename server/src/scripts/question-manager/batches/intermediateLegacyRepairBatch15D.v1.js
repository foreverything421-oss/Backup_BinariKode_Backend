const { buildIntSpec } = require('./intermediateLegacyRepairBatch14F.v1');
const intermediateLegacyRepairBatch15D = [];
const originFile = 'intermediateLegacyRepairBatch15D.v1.js';
let seed = 15042027;
const rand = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n);

// The oracle scans every interval for each small query; references sweep sorted queries with a heap.
{
  const oracle = (intervals,queries) => queries.map(q => {
    let best=Infinity;for(const [l,r] of intervals)if(l<=q&&q<=r)best=Math.min(best,r-l+1);
    return best===Infinity?-1:best;
  }).join(' ');
  const pairs=[[[[1,4],[2,4],[3,6],[4,4]],[2,3,4,5]],[[[2,3],[2,5],[1,8],[20,25]],[2,19,5,22]],[[[1,1]],[1,2]],[[[1,100],[4,4],[3,5]],[4,1,100]]];
  for(let i=0;i<18;i++){const intervals=Array.from({length:1+rand(12)},()=>{const l=1+rand(30);return [l,l+rand(12)];});pairs.push([intervals,Array.from({length:1+rand(12)},()=>1+rand(40))]);}
  const rs={
    python:`import sys,heapq\nd=list(map(int,sys.stdin.read().split()));n,c=d[:2];p=2;iv=[]\nfor i in range(n):iv.append((d[p],d[p+1]));p+=c\nm=d[p];p+=1;qs=d[p:p+m];iv.sort();h=[];ans=[-1]*m;j=0\nfor q,i in sorted((q,i) for i,q in enumerate(qs)):\n    while j<n and iv[j][0]<=q:\n        l,r=iv[j];heapq.heappush(h,(r-l+1,r));j+=1\n    while h and h[0][1]<q:heapq.heappop(h)\n    if h:ans[i]=h[0][0]\nprint(*ans)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt(),c=s.nextInt();int[][]a=new int[n][2];for(int i=0;i<n;i++)for(int j=0;j<c;j++){int v=s.nextInt();if(j<2)a[i][j]=v;}int m=s.nextInt();int[][]q=new int[m][2];for(int i=0;i<m;i++){q[i][0]=s.nextInt();q[i][1]=i;}Arrays.sort(a,Comparator.comparingInt(x->x[0]));Arrays.sort(q,Comparator.comparingInt(x->x[0]));PriorityQueue<int[]>h=new PriorityQueue<>(Comparator.comparingInt(x->x[0]));int[]ans=new int[m];Arrays.fill(ans,-1);int j=0;for(int[]t:q){while(j<n&&a[j][0]<=t[0]){h.add(new int[]{a[j][1]-a[j][0]+1,a[j][1]});j++;}while(!h.isEmpty()&&h.peek()[1]<t[0])h.poll();if(!h.isEmpty())ans[t[1]]=h.peek()[0];}for(int i=0;i<m;i++){if(i>0)System.out.print(" ");System.out.print(ans[i]);}System.out.println();}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n,c;cin>>n>>c;vector<pair<int,int>>a(n);for(auto &x:a)cin>>x.first>>x.second;int m;cin>>m;vector<pair<int,int>>q(m);for(int i=0;i<m;i++){cin>>q[i].first;q[i].second=i;}sort(a.begin(),a.end());sort(q.begin(),q.end());priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>>h;vector<int>ans(m,-1);int j=0;for(auto [v,id]:q){while(j<n&&a[j].first<=v){h.push({a[j].second-a[j].first+1,a[j].second});j++;}while(!h.empty()&&h.top().second<v)h.pop();if(!h.empty())ans[id]=h.top().first;}for(int i=0;i<m;i++)cout<<(i?" ":"")<<ans[i];cout<<'\\n';}`,
    c:`#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int l,r;} Iv;typedef struct{int v,id;} Q;typedef struct{int len,r;} H;Iv a[100005];Q q[100005];H h[100005];int ans[100005],sz;int ci(const void*x,const void*y){const Iv*p=x,*t=y;return (p->l>t->l)-(p->l<t->l);}int cq(const void*x,const void*y){const Q*p=x,*t=y;return (p->v>t->v)-(p->v<t->v);}int less(H x,H y){return x.len<y.len||(x.len==y.len&&x.r<y.r);}void push(H x){int i=++sz;while(i>1&&less(x,h[i/2])){h[i]=h[i/2];i/=2;}h[i]=x;}void pop(){H x=h[sz--];int i=1;while(i*2<=sz){int c=i*2;if(c+1<=sz&&less(h[c+1],h[c]))c++;if(!less(h[c],x))break;h[i]=h[c];i=c;}if(sz)h[i]=x;}int main(){int n,c,m;scanf("%d%d",&n,&c);for(int i=0;i<n;i++)scanf("%d%d",&a[i].l,&a[i].r);scanf("%d",&m);for(int i=0;i<m;i++){scanf("%d",&q[i].v);q[i].id=i;ans[i]=-1;}qsort(a,n,sizeof(Iv),ci);qsort(q,m,sizeof(Q),cq);int j=0;for(int i=0;i<m;i++){int v=q[i].v;while(j<n&&a[j].l<=v){push((H){a[j].r-a[j].l+1,a[j].r});j++;}while(sz&&h[1].r<v)pop();if(sz)ans[q[i].id]=h[1].len;}for(int i=0;i<m;i++)printf(i?" %d":"%d",ans[i]);puts("");}`,
  };
  intermediateLegacyRepairBatch15D.push(buildIntSpec({slug:'minimum-interval-to-include-each-query',title:'Minimum Interval to Include Each Query',
    description:'For each query integer, find the length of the shortest inclusive interval containing it. The length of [left,right] is right-left+1. If no interval contains a query, its answer is -1. Output answers in original query order.',
    inputFormat:'Line 1 contains n and 2. The next n lines contain left and right. The next line contains m. The final line contains m query integers.',outputFormat:'Print m space-separated integers in query order.',
    constraints:['1 <= n,m <= 100000','1 <= left <= right <= 10000000','1 <= queries[i] <= 10000000'],
    primaryTopicId:'heaps',subtopicId:'heaps.priority-queue',patternIds:['scheduling'],difficultyScore:8,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('r-l+1','r-l'),java:rs.java.replace('a[j][1]-a[j][0]+1','a[j][1]-a[j][0]'),cpp:rs.cpp.replace('a[j].second-a[j].first+1','a[j].second-a[j].first'),c:rs.c.replace('a[j].r-a[j].l+1','a[j].r-a[j].l')},
    pairs,makeCase:([iv,q])=>({input:`${iv.length} 2\n${iv.map(x=>x.join(' ')).join('\n')}\n${q.length}\n${q.join(' ')}\n`,output:oracle(iv,q)}),
    explanations:['The shortest covering interval lengths are 3, 3, 1 and 4.','The second query has no covering interval.'],originFile,
  }));
}

// Enumerate every order to find the maximum initial capital needed across orders.
{
  const oracle = tasks => {
    let worst=0;const visit=(mask,balance,need)=>{if(mask===(1<<tasks.length)-1){worst=Math.max(worst,need);return;}
      for(let i=0;i<tasks.length;i++)if(!(mask&(1<<i))){const [cost,back]=tasks[i];visit(mask|(1<<i),balance-cost+back,Math.max(need,cost-balance));}};
    visit(0,0,0);return worst;
  };
  const pairs=[[[2,1],[5,0],[4,2]],[[3,0],[0,3]],[[0,0]],[[5,10]],[[1000000000,0],[0,1000000000]],[[10,1],[10,9],[1,10]]];
  for(let i=0;i<17;i++)pairs.push(Array.from({length:1+rand(7)},()=>[rand(21),rand(21)]));
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));n,c=d[:2];loss=extra=0\nfor i in range(n):\n    cost,back=d[2+i*c:4+i*c];loss+=max(0,cost-back);extra=max(extra,min(cost,back))\nprint(loss+extra)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt(),c=s.nextInt();long loss=0,extra=0;for(int i=0;i<n;i++){long cost=s.nextLong(),back=s.nextLong();loss+=Math.max(0,cost-back);extra=Math.max(extra,Math.min(cost,back));}System.out.println(loss+extra);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n,c;cin>>n>>c;long long cost,back,loss=0,extra=0;for(int i=0;i<n;i++){cin>>cost>>back;loss+=max(0LL,cost-back);extra=max(extra,min(cost,back));}cout<<loss+extra<<'\\n';}`,
    c:`#include <stdio.h>\nint main(){int n,c;scanf("%d%d",&n,&c);long long cost,back,loss=0,extra=0;for(int i=0;i<n;i++){scanf("%lld%lld",&cost,&back);if(cost>back)loss+=cost-back;long long v=cost<back?cost:back;if(v>extra)extra=v;}printf("%lld\\n",loss+extra);}`,
  };
  intermediateLegacyRepairBatch15D.push(buildIntSpec({slug:'minimum-money-required-before-transactions',title:'Minimum Money Required Before Transactions',
    description:'Complete every transaction exactly once, in an arbitrary order. Transaction [cost,cashback] requires at least cost money before it and then changes money by -cost+cashback. Print the smallest initial money that guarantees completion regardless of the order.',
    inputFormat:'Line 1 contains n and 2. Each of the next n lines contains cost and cashback.',outputFormat:'Print one integer.',
    constraints:['1 <= n <= 100000','0 <= cost,cashback <= 1000000000'],
    primaryTopicId:'greedy',subtopicId:'greedy.resource-allocation',difficultyScore:8,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('min(cost,back)','cost'),java:rs.java.replace('Math.min(cost,back)','cost'),cpp:rs.cpp.replace('min(cost,back)','cost'),c:rs.c.replace('cost<back?cost:back','cost')},
    pairs,makeCase:t=>({input:`${t.length} 2\n${t.map(x=>x.join(' ')).join('\n')}\n`,output:oracle(t)}),
    explanations:['Starting with 10 covers every possible transaction order.','Three is sufficient for either order.'],originFile,
  }));
}

// Enumerate every triple move by BFS for short generated strings.
{
  const oracle=s=>{let start=0;for(let i=0;i<s.length;i++)if(s[i]==='X')start|=1<<i;if(!start)return 0;let seen=new Set([start]),front=[start],steps=0;
    while(front.length){steps++;const next=[];for(const mask of front)for(let i=0;i+2<s.length;i++){const after=mask&~(7<<i);if(after===0)return steps;if(!seen.has(after)){seen.add(after);next.push(after);}}front=next;}throw new Error('No cover');};
  const pairs=['XXX','XXOX','OOOO','XOO','OOX','XOX','OXOXOX','XXXXXXXXXX'];
  for(let i=0;i<18;i++)pairs.push(Array.from({length:3+rand(8)},()=>rand(2)?'X':'O').join(''));
  const rs={
    python:`import sys\ns=sys.stdin.read().strip();ans=0;i=0\nwhile i<len(s):\n    if s[i]=='X':ans+=1;i+=3\n    else:i+=1\nprint(ans)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int ans=0;for(int i=0;i<s.length();){if(s.charAt(i)=='X'){ans++;i+=3;}else i++;}System.out.println(ans);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){string s;cin>>s;int ans=0;for(int i=0;i<(int)s.size();){if(s[i]=='X'){ans++;i+=3;}else i++;}cout<<ans<<'\\n';}`,
    c:`#include <stdio.h>\nchar s[1005];int main(){scanf("%1004s",s);int ans=0;for(int i=0;s[i];){if(s[i]=='X'){ans++;i+=3;}else i++;}printf("%d\\n",ans);}`,
  };
  intermediateLegacyRepairBatch15D.push(buildIntSpec({slug:'minimum-moves-to-convert-string',title:'Minimum Moves to Convert String',
    description:'A move chooses three consecutive positions and changes them all to O. Given a string of X and O, print the fewest moves needed to remove every X.',
    inputFormat:'One string s with no surrounding quotes.',outputFormat:'Print one nonnegative integer.',constraints:['3 <= s.length <= 1000','s[i] is X or O'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:3,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('i+=3','i+=2'),java:rs.java.replace('i+=3','i+=2'),cpp:rs.cpp.replace('i+=3','i+=2'),c:rs.c.replace('i+=3','i+=2')},
    pairs,makeCase:s=>({input:`${s}\n`,output:oracle(s)}),explanations:['One move changes all three X characters.','Two moves cover the first two and last X.'],originFile,
  }));
}

// Enumerate every target pair sum and each pair's zero, one, or two changes.
{
  const oracle=(a,limit)=>{let best=Infinity;for(let sum=2;sum<=2*limit;sum++){let moves=0;for(let i=0;i<a.length/2;i++){const x=a[i],y=a[a.length-1-i];if(x+y===sum)continue;let one=false;for(let v=1;v<=limit;v++)if(v+x===sum||v+y===sum){one=true;break;}moves+=one?1:2;}best=Math.min(best,moves);}return best;};
  const pairs=[[[1,2,4,3],4],[[1,2,2,1],2],[[1,2,1,2],2],[[1,1],1],[[1,5,3,4,2,6],6]];
  for(let i=0;i<17;i++){const limit=2+rand(12),n=2*(1+rand(6));pairs.push([Array.from({length:n},()=>1+rand(limit)),limit]);}
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];limit=d[1+n];diff=[0]*(2*limit+3)\nfor i in range(n//2):\n    x,y=a[i],a[n-1-i];lo=min(x,y)+1;hi=max(x,y)+limit;diff[2]+=2;diff[lo]-=1;diff[x+y]-=1;diff[x+y+1]+=1;diff[hi+1]+=1\ncur=0;ans=n\nfor s in range(2,2*limit+1):cur+=diff[s];ans=min(ans,cur)\nprint(ans)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int limit=sc.nextInt();int[]d=new int[2*limit+3];for(int i=0;i<n/2;i++){int x=a[i],y=a[n-1-i],lo=Math.min(x,y)+1,hi=Math.max(x,y)+limit;d[2]+=2;d[lo]--;d[x+y]--;d[x+y+1]++;d[hi+1]++;}int cur=0,ans=n;for(int s=2;s<=2*limit;s++){cur+=d[s];ans=Math.min(ans,cur);}System.out.println(ans);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n,limit;cin>>n;vector<int>a(n);for(int&x:a)cin>>x;cin>>limit;vector<int>d(2*limit+3);for(int i=0;i<n/2;i++){int x=a[i],y=a[n-1-i],lo=min(x,y)+1,hi=max(x,y)+limit;d[2]+=2;d[lo]--;d[x+y]--;d[x+y+1]++;d[hi+1]++;}int cur=0,ans=n;for(int s=2;s<=2*limit;s++){cur+=d[s];ans=min(ans,cur);}cout<<ans<<'\\n';}`,
    c:`#include <stdio.h>\nint a[100005],d[200005];int main(){int n,limit;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&a[i]);scanf("%d",&limit);for(int i=0;i<n/2;i++){int x=a[i],y=a[n-1-i],lo=(x<y?x:y)+1,hi=(x>y?x:y)+limit;d[2]+=2;d[lo]--;d[x+y]--;d[x+y+1]++;d[hi+1]++;}int cur=0,ans=n;for(int s=2;s<=2*limit;s++){cur+=d[s];if(cur<ans)ans=cur;}printf("%d\\n",ans);}`,
  };
  intermediateLegacyRepairBatch15D.push(buildIntSpec({slug:'minimum-moves-to-make-array-complementary',title:'Minimum Moves to Make Array Complementary',
    description:'The array has even length. In one move replace one element with an integer from 1 through limit. Find the fewest moves so every mirrored pair has the same sum.',
    inputFormat:'Line 1 contains even n. Line 2 contains n integers. Line 3 contains limit.',outputFormat:'Print one nonnegative integer.',
    constraints:['2 <= n <= 100000','n is even','1 <= nums[i] <= limit <= 100000'],
    primaryTopicId:'prefix-sums',subtopicId:'prefix-sums.prefix-array',difficultyScore:6,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('diff[x+y]-=1','diff[x+y]+=1'),java:rs.java.replace('d[x+y]--','d[x+y]++'),cpp:rs.cpp.replace('d[x+y]--','d[x+y]++'),c:rs.c.replace('d[x+y]--','d[x+y]++')},
    pairs,makeCase:([a,l])=>({input:`${a.length}\n${a.join(' ')}\n${l}\n`,output:oracle(a,l)}),
    explanations:['One replacement makes both mirrored sums 4.','Two replacements are required.'],originFile,
  }));
}

// Small-state BFS is independent of the reverse greedy reference implementation.
{
  const oracle=(target,maxDoubles)=>{const seen=new Set(['1,0']),queue=[[1,0,0]];for(let head=0;head<queue.length;head++){const [v,d,steps]=queue[head];if(v===target)return steps;for(const [w,e] of [[v+1,d],[v*2,d+1]])if(w<=target&&e<=maxDoubles){const key=`${w},${e}`;if(!seen.has(key)){seen.add(key);queue.push([w,e,steps+1]);}}}throw new Error('Unreachable');};
  const pairs=[[5,0],[19,2],[10,4],[1,100],[2,0],[2,1],[31,1],[64,6],[37,3]];
  for(let i=0;i<18;i++)pairs.push([1+rand(120),rand(8)]);
  const rs={
    python:`import sys\ntarget,doubles=map(int,sys.stdin.read().split());moves=0\nwhile target>1 and doubles>0:\n    if target%2:target-=1\n    else:target//=2;doubles-=1\n    moves+=1\nprint(moves+target-1)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);long target=s.nextLong();int doubles=s.nextInt();long moves=0;while(target>1&&doubles>0){if(target%2==1)target--;else{target/=2;doubles--;}moves++;}System.out.println(moves+target-1);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){long long target,moves=0;int doubles;cin>>target>>doubles;while(target>1&&doubles>0){if(target%2)target--;else{target/=2;doubles--;}moves++;}cout<<moves+target-1<<'\\n';}`,
    c:`#include <stdio.h>\nint main(){long long target,moves=0;int doubles;scanf("%lld%d",&target,&doubles);while(target>1&&doubles>0){if(target%2)target--;else{target/=2;doubles--;}moves++;}printf("%lld\\n",moves+target-1);}`,
  };
  intermediateLegacyRepairBatch15D.push(buildIntSpec({slug:'minimum-moves-to-reach-target-score',title:'Minimum Moves to Reach Target Score',
    description:'Start at 1. A move increments the current number by one or doubles it. Doubling may be used at most maxDoubles times. Print the fewest moves needed to reach target.',
    inputFormat:'Line 1 contains target. Line 2 contains maxDoubles.',outputFormat:'Print one nonnegative integer.',
    constraints:['1 <= target <= 1000000000','0 <= maxDoubles <= 100'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:5,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('target%2','target%3'),java:rs.java.replace('target%2','target%3'),cpp:rs.cpp.replace('target%2','target%3'),c:rs.c.replace('target%2','target%3')},
    pairs,makeCase:([t,d])=>({input:`${t}\n${d}\n`,output:oracle(t,d)}),
    explanations:['Without doubling, four increments are needed.','The minimum is seven moves with at most two doublings.'],originFile,
  }));
}

module.exports = { intermediateLegacyRepairBatch15D };
