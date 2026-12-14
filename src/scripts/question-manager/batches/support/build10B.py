"""Reproducible independent oracle generator for 18 ORIGINAL legacy repairs (seed 1002).
No DB/network operations. Small cases use exhaustive/reference-model algorithms;
large structured cases use explicitly derived expected results.
"""
import json, random, itertools, collections, pathlib, copy
ROOT=pathlib.Path(__file__).resolve().parents[5]
legacy={q['slug']:q for q in json.loads((ROOT/'.local/question-audits/legacy-canonical-2021.json').read_text())['items']}
tax=json.loads((ROOT/'src/shared/config/learning/taxonomy.v1.json').read_text())
random.seed(1002)
items=[]
JHEAD='''import java.io.*; import java.util.*;
public class Solution {
static class Fast {InputStream in=System.in;byte[] b=new byte[65536];int p=0,n=0;int read()throws Exception{if(p>=n){n=in.read(b);p=0;if(n<0)return -1;}return b[p++];}String next()throws Exception{StringBuilder s=new StringBuilder();int c;do{c=read();}while(c<=32&&c>=0);while(c>32){s.append((char)c);c=read();}return s.toString();}int ni()throws Exception{return Integer.parseInt(next());}long nl()throws Exception{return Long.parseLong(next());}}
static Fast f=new Fast();
'''
CHEAD='''#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>
typedef long long ll;
int cmp(const void*a,const void*b){int x=*(const int*)a,y=*(const int*)b;return (x>y)-(x<y);}
int min(int a,int b){return a<b?a:b;} int max(int a,int b){return a>b?a:b;}
'''
def progs(py,j,c,je='',ce=''):
 return {'python':'import sys\n'+py+'\n','java':JHEAD+je+'\npublic static void main(String[]args)throws Exception{'+j+'}\n}\n','c':CHEAD+ce+'\nint main(void){'+c+'return 0;}\n','cpp':CHEAD+ce+'\nint main(){'+c+'return 0;}\n'}
def line(a):return ' '.join(map(str,a))
def arr(a):return str(len(a))+'\n'+line(a)+'\n'
def add(slug,fmt,out,topic,sub,pattern,refs,cases,mut,notes,desc=None):
 q=legacy[slug];t=next(x for x in tax['topics'] if x['id']==topic)
 tests=[{'input':i,'expectedOutput':str(o),'disclosure':'public_sample' if k<2 else 'debugging' if k<5 else 'protected','isHidden':k>=2} for k,(i,o) in enumerate(cases)]
 starters={'python':'import sys\n\ndef main():\n    # Read the documented input and print the requested result.\n    pass\n\nif __name__ == "__main__":\n    main()\n','java':'import java.util.*; public class Solution { public static void main(String[] args) { Scanner sc=new Scanner(System.in); /* Implement the documented algorithm. */ sc.close(); } }','cpp':'#include <iostream>\nint main(){ /* Read input and solve. */ return 0;}','c':'#include <stdio.h>\nint main(void){ /* Read input and solve. */ return 0;}'}
 wrong={}
 for lang,code in refs.items():
  old,new=mut[lang] if isinstance(mut,dict) else mut
  assert old in code,(slug,lang,old)
  wrong[lang]=[{'name':'problem-specific-'+slug,'code':code.replace(old,new,1)}]
 items.append({'masterQuestionId':'mq_'+slug,'kind':'programming','title':q['title'],'slug':slug,'description':desc or q['description'],'inputFormat':fmt,'outputFormat':out,'constraints':q['constraints'],'difficulty':q['difficulty'],'status':'draft','isAssessmentOnly':False,'visibility':{'scope':'college','departmentIds':[]},'sourceType':'master_curated','originReference':'batches/intermediateLegacyRepairBatch10B.v1.js:'+slug,'supportedLanguages':['java','cpp','c','python'],'provenance':{'source':'imported','license':'unknown','evidenceReference':'repository:intermediateLegacyRepairBatch10B.v1.js#'+slug,'reviewStatus':'pending'},'learning':{'taxonomyVersion':1,'level':t['level'],'stage':t['stage'],'primaryTopicId':topic,'secondaryTopicIds':[],'subtopicIds':[topic+'.'+sub],'objectiveIds':[topic+'.'+sub+'.apply'],'patternIds':[pattern],'prerequisiteIds':[],'difficultyScore':3 if q['difficulty']=='Easy' else 5,'estimatedTimeMinutes':25,'usage':['core-learning','adaptive-practice','revision'],'pool':'public_practice','reviewStatus':'draft'},'starterCode':starters,'referenceSolutions':refs,'extraWrongSolutions':wrong,'testCases':tests,'examples':[{'input':x['input'],'output':x['expectedOutput'],'explanation':'The result follows the ordered input and the stated rules.'} for x in tests[:2]],'hints':[notes],'timeLimitMs':5000,'memoryLimitKb':262144,'tags':[topic,t['level']]})

# 1. Graph distances: independent BFS model versus three-path mathematical references.
def houses(n,x,y):
 g=[[] for _ in range(n)]
 for i in range(n-1):g[i].append(i+1);g[i+1].append(i)
 g[x-1].append(y-1);g[y-1].append(x-1);out=[0]*n
 for s in range(n):
  d=[-1]*n;d[s]=0;que=collections.deque([s])
  while que:
   u=que.popleft()
   for v in g[u]:
    if d[v]<0:d[v]=d[u]+1;que.append(v)
  for v in range(n):
   if v!=s:out[d[v]-1]+=1
 return line(out)
ps=[(3,1,3),(5,2,4),(2,1,1),(4,1,1),(100,1,100),(100,50,50)]+[(n,random.randint(1,n),random.randint(1,n)) for n in range(2,17)]
refs=progs('''n,x,y=map(int,sys.stdin.read().split());a=[0]*n
for i in range(1,n+1):
 for j in range(1,n+1):
  if i!=j:
   d=min(abs(i-j),abs(i-x)+1+abs(j-y),abs(i-y)+1+abs(j-x));a[d-1]+=1
print(*a)''','''int n=f.ni(),x=f.ni(),y=f.ni();int[]a=new int[n];for(int i=1;i<=n;i++)for(int j=1;j<=n;j++)if(i!=j){int d=Math.min(Math.abs(i-j),Math.min(Math.abs(i-x)+1+Math.abs(j-y),Math.abs(i-y)+1+Math.abs(j-x)));a[d-1]++;}for(int z:a)System.out.print(z+" ");''','''int n,x,y;scanf("%d%d%d",&n,&x,&y);int a[101]={0};for(int i=1;i<=n;i++)for(int j=1;j<=n;j++)if(i!=j){int d=min(abs(i-j),min(abs(i-x)+1+abs(j-y),abs(i-y)+1+abs(j-x)));a[d-1]++;}for(int i=0;i<n;i++)printf("%d ",a[i]);''')
add('count-the-number-of-houses-at-a-certain-distance-i','Three integers n, x, y.','Print n integers: counts of ordered pairs of distinct houses at distances 1 through n.','graphs','bfs','shortest-path',refs,[(f'{n}\n{x}\n{y}\n',houses(n,x,y)) for n,x,y in ps],{k:('i!=j','i<j') for k in refs},'A shortest route is either the line route or uses the extra edge in one of its two orientations. O(n^2) time.')

# 2. Request intervals: direct set scanning oracle, offline two-pointer references.
def servercase(n,logs,x,qs):return (f'{n} {len(logs)} {x} {len(qs)}\n'+'\n'.join(line(r) for r in logs)+'\n'+line(qs)+'\n',line(n-len({s for s,t in logs if q-x<=t<=q}) for q in qs))
cs=[servercase(3,[(1,3),(2,6),(1,5)],5,[10,11]),servercase(3,[(2,4),(2,1),(1,2),(3,1)],2,[3,4]),servercase(1,[(1,1)],1,[2,3]),servercase(5,[(1,4),(1,4),(2,3)],2,[5,4,5,3])]
for _ in range(14):
 n=random.randint(1,8);x=random.randint(1,5);cs.append(servercase(n,[(random.randint(1,n),random.randint(1,20)) for _ in range(random.randint(1,20))],x,[random.randint(x+1,25) for _ in range(12)]))
cs.append((f'100000 100000 100000 100000\n'+''.join(f'{i} 100000\n' for i in range(1,100001))+line([100001]*100000)+'\n',line([0]*100000)))
refs=progs('''a=list(map(int,sys.stdin.buffer.read().split()));n,m,x,q=a[:4];logs=sorted((a[4+2*i+1],a[4+2*i]) for i in range(m));qs=a[4+2*m:];cnt=[0]*(n+1);active=0;l=r=0;ans=[0]*q
for t,i in sorted((t,i) for i,t in enumerate(qs)):
 while r<m and logs[r][0]<=t:
  s=logs[r][1];active+=cnt[s]==0;cnt[s]+=1;r+=1
 while l<r and logs[l][0]<t-x:
  s=logs[l][1];cnt[s]-=1;active-=cnt[s]==0;l+=1
 ans[i]=n-active
print(*ans)''','''int n=f.ni(),m=f.ni(),x=f.ni(),q=f.ni();int[][]logs=new int[m][2],qs=new int[q][2];for(int i=0;i<m;i++){logs[i][1]=f.ni();logs[i][0]=f.ni();}for(int i=0;i<q;i++){qs[i][0]=f.ni();qs[i][1]=i;}Arrays.sort(logs,Comparator.comparingInt(v->v[0]));Arrays.sort(qs,Comparator.comparingInt(v->v[0]));int[]cnt=new int[n+1],ans=new int[q];int l=0,r=0,active=0;for(int[]v:qs){int t=v[0];while(r<m&&logs[r][0]<=t){int s=logs[r++][1];if(cnt[s]++==0)active++;}while(l<r&&logs[l][0]<t-x){int s=logs[l++][1];if(--cnt[s]==0)active--;}ans[v[1]]=n-active;}for(int z:ans)System.out.print(z+" ");''','''int n,m,x,q;scanf("%d%d%d%d",&n,&m,&x,&q);P*logs=(P*)malloc(m*sizeof(P)),*qs=(P*)malloc(q*sizeof(P));int*cnt=(int*)calloc(n+1,sizeof(int)),*ans=(int*)malloc(q*sizeof(int));for(int i=0;i<m;i++)scanf("%d%d",&logs[i].b,&logs[i].a);for(int i=0;i<q;i++){scanf("%d",&qs[i].a);qs[i].b=i;}qsort(logs,m,sizeof(P),pcmp);qsort(qs,q,sizeof(P),pcmp);int l=0,r=0,active=0;for(int i=0;i<q;i++){int t=qs[i].a;while(r<m&&logs[r].a<=t){int s=logs[r++].b;if(cnt[s]++==0)active++;}while(l<r&&logs[l].a<t-x){int s=logs[l++].b;if(--cnt[s]==0)active--;}ans[qs[i].b]=n-active;}for(int i=0;i<q;i++)printf("%d ",ans[i]);''',ce='typedef struct {int a,b;}P;int pcmp(const void*a,const void*b){return ((const P*)a)->a-((const P*)b)->a;}')
add('count-zero-request-servers','n m x q, followed by m lines server_id time, then q query times.','Print q zero-request server counts in original query order.','sliding-window','variable-window','variable-window',refs,cs,{k:('<t-x','<=t-x') for k in refs},'Sort logs and queries; maintain multiplicities in the inclusive time window. O((m+q) log(m+q)+n) time.')

# 3. Decoding: materialize short tapes; huge one-letter tape has known result.
def decode(s):
 t=''
 for c in s:t=t*int(c) if c.isdigit() else t+c
 return t
ps=[('leet2code3',10),('ha22',5),('ab2',4),('abc3d',10),('a2',1)]
for _ in range(18):
 s='a'+''.join(random.choice('abc23') for _ in range(random.randint(1,8)));t=decode(s);ps.append((s,random.randint(1,len(t))))
cs=[(s+'\n'+str(k)+'\n',decode(s)[k-1]) for s,k in ps];cs.append(('a2345678999999999999999\n1000000000\n','a'));cs.append(('a'*100+'\n100\n','a'))
refs=progs('''s,k=sys.stdin.read().split();k=int(k);size=0
for c in s:size=size*int(c) if c.isdigit() else size+1
for c in reversed(s):
 k%=size
 if c.isalpha() and k==0:
  print(c);break
 size=size//int(c) if c.isdigit() else size-1''','''String s=f.next();long k=f.nl(),size=0;for(char c:s.toCharArray())size=c>='2'&&c<='9'?size*(c-'0'):size+1;for(int i=s.length()-1;i>=0;i--){char c=s.charAt(i);k%=size;if(c>='a'&&k==0){System.out.println(c);break;}if(c>='2'&&c<='9')size/=c-'0';else size--;}''','''char s[105];ll k,size=0;scanf("%s%lld",s,&k);for(int i=0;s[i];i++){char c=s[i];size=c>='2'&&c<='9'?size*(c-'0'):size+1;}for(int i=(int)strlen(s)-1;i>=0;i--){char c=s[i];k%=size;if(c>='a'&&k==0){printf("%c\\n",c);break;}if(c>='2'&&c<='9')size/=c-'0';else size--;}''')
add('decoded-string-at-index','Unquoted encoded string s, then integer k.','Print the single lowercase letter at decoded position k, without quotes.','stack-queue','expression-evaluation','expression-parsing',refs,cs,{k:('k==0','k==1') for k in refs},'Track the 64-bit expanded length, then reverse repetitions without materializing the tape. O(length(s)) time.')
# 4. Zigzag: exhaustive decrement assignments on small arrays, direct math on long flat arrays.
def zig_brute(a):
 best=10**9
 for b in itertools.product(*[range(-1,v+1) for v in a]):
  if any(all((b[i]<b[i+1])==(i%2==p) for i in range(len(b)-1)) for p in (0,1)):
   best=min(best,sum(a)-sum(b))
 return best
ps=[[1,2,3],[9,6,1,6,2],[1],[1,1],[2,2,2],[3,1,3,1]]+[[random.randint(1,3) for _ in range(random.randint(1,5))] for _ in range(12)]
cs=[(arr(a),zig_brute(a)) for a in ps];cs.append((arr([1000]*1000),500));cs.append((arr([1,1000]*500),0))
refs=progs('''v=list(map(int,sys.stdin.read().split()));a=v[1:];n=len(a);cost=[0,0]
for i,x in enumerate(a):
 bound=min(a[i-1] if i else 1000000,a[i+1] if i+1<n else 1000000)
 cost[i%2]+=max(0,x-bound+1)
print(min(cost))''','''int n=f.ni();int[]a=new int[n],cost=new int[2];for(int i=0;i<n;i++)a[i]=f.ni();for(int i=0;i<n;i++){int bound=Math.min(i>0?a[i-1]:1000000,i+1<n?a[i+1]:1000000);cost[i%2]+=Math.max(0,a[i]-bound+1);}System.out.println(Math.min(cost[0],cost[1]));''','''int n,a[1000],cost[2]={0,0};scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&a[i]);for(int i=0;i<n;i++){int bound=min(i>0?a[i-1]:1000000,i+1<n?a[i+1]:1000000);cost[i%2]+=max(0,a[i]-bound+1);}printf("%d",min(cost[0],cost[1]));''')
add('decrease-elements-to-make-array-zigzag','n, followed by n integers.','Print the minimum total decrements.','greedy','local-choices','sorting-decisions',refs,cs,{ 'python':('x-bound+1','x-bound'), 'java':('a[i]-bound+1','a[i]-bound'),'c':('a[i]-bound+1','a[i]-bound'),'cpp':('a[i]-bound+1','a[i]-bound')},'Evaluate the two possible valley parities. Decrease valleys below both original neighbors; never decrease peaks. O(n).')

# 5. Painting: independently inspect active color sets on endpoint intervals.
def paint(ss):
 pts=sorted({p for a,b,c in ss for p in (a,b)});res=[]
 for a,b in zip(pts,pts[1:]):
  colors={c for l,r,c in ss if l<=a<r}
  if colors:res.append((a,b,sum(colors)))
 return str(len(res))+'\n'+'\n'.join(line(x) for x in res)
def pcase(ss,answer=None):return (str(len(ss))+'\n'+'\n'.join(line(x) for x in ss)+'\n',paint(ss) if answer is None else answer)
cs=[pcase([(1,4,5),(4,7,7),(1,7,9)]),pcase([(1,7,9),(6,8,15),(8,10,7)]),pcase([(1,4,5),(1,4,7),(4,7,1),(4,7,11)]),pcase([(1,2,1000000000)]),pcase([(1,3,2),(5,7,3)])]
for _ in range(12):
 ss=[]
 for c in range(1,random.randint(2,12)):
  l=random.randint(1,15);ss.append((l,random.randint(l+1,20),c))
 cs.append(pcase(ss))
ss=[(1,100000,1000000000-i) for i in range(20000)];cs.append(pcase(ss,'1\n1 100000 '+str(sum(x[2] for x in ss))))
refs=progs('''a=list(map(int,sys.stdin.buffer.read().split()));events={}
for i in range(a[0]):
 l,r,c=a[1+3*i:4+3*i];events[l]=events.get(l,0)+c;events[r]=events.get(r,0)-c
pts=sorted(events);total=0;out=[]
for i,x in enumerate(pts[:-1]):
 total+=events[x]
 if total:out.append((x,pts[i+1],total))
print(len(out))
for row in out:print(*row)''','''int n=f.ni();TreeMap<Integer,Long>e=new TreeMap<>();for(int i=0;i<n;i++){int l=f.ni(),r=f.ni();long c=f.nl();e.put(l,e.getOrDefault(l,0L)+c);e.put(r,e.getOrDefault(r,0L)-c);}long total=0;Integer prev=null;ArrayList<String>out=new ArrayList<>();for(Map.Entry<Integer,Long>v:e.entrySet()){int x=v.getKey();if(prev!=null&&total!=0)out.add(prev+" "+x+" "+total);total+=v.getValue();prev=x;}System.out.println(out.size());for(String row:out)System.out.println(row);''','''int n;scanf("%d",&n);ll*e=(ll*)calloc(100001,sizeof(ll));int*mark=(int*)calloc(100001,sizeof(int));for(int i=0;i<n;i++){int l,r;ll c;scanf("%d%d%lld",&l,&r,&c);e[l]+=c;e[r]-=c;mark[l]=mark[r]=1;}ll total=0;int prev=-1,count=0;for(int x=1;x<=100000;x++)if(mark[x]){if(prev!=-1&&total!=0)count++;total+=e[x];prev=x;}printf("%d\n",count);total=0;prev=-1;for(int x=1;x<=100000;x++)if(mark[x]){if(prev!=-1&&total!=0)printf("%d %d %lld\n",prev,x,total);total+=e[x];prev=x;}''')
add('describe-the-painting','n, then n lines start end color.','Print the segment count, then left right mixed-color-sum for each segment in increasing left endpoint order. Distinct adjacent color sets remain separate even when their sums are equal.','prefix-sums','prefix-array','prefix-suffix',refs,cs,{'python':('if total:','if total and events[x]:'),'java':('prev!=null&&total!=0','prev!=null&&total!=0&&v.getValue()!=0'),'c':('if(mark[x])','if(e[x])'),'cpp':('if(mark[x])','if(e[x])')},'Sweep all endpoints and sum signed color events. Retain endpoints even when net change is zero because the underlying color sets change. O(n log n), or O(n+coordinate bound).')

# 6. Asteroids: exhaustive permutation search for small arrays.
def asteroid(m,a):
 def go(m,mask):
  if mask==(1<<len(a))-1:return True
  return any(m>=v and go(m+v,mask|1<<i) for i,v in enumerate(a) if not(mask>>i&1))
 return go(m,0)
ps=[(10,[3,9,19,5,21]),(5,[4,9,23,4]),(1,[1]),(1,[2]),(3,[3,6,12])]+[(random.randint(1,8),[random.randint(1,15) for _ in range(random.randint(1,7))]) for _ in range(16)]
cs=[(str(m)+'\n'+arr(a),str(asteroid(m,a)).lower()) for m,a in ps];cs.append(('100000\n'+arr([100000]*100000),'true'))
refs=progs('''v=list(map(int,sys.stdin.buffer.read().split()));mass=v[0];ok=True
for x in sorted(v[2:]):
 if mass<x:ok=False;break
 mass+=x
print(str(ok).lower())''','''long mass=f.nl();int n=f.ni();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=f.ni();Arrays.sort(a);boolean ok=true;for(int x:a){if(mass<x){ok=false;break;}mass+=x;}System.out.println(ok);''','''ll mass;int n;scanf("%lld%d",&mass,&n);int*a=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++)scanf("%d",&a[i]);qsort(a,n,sizeof(int),cmp);int ok=1;for(int i=0;i<n;i++){int x=a[i];if(mass<x){ok=0;break;}mass+=x;}printf("%s",ok?"true":"false");''')
add('destroying-asteroids','mass, then n, then n asteroid masses.','Print true if all asteroids can be destroyed, otherwise false.','greedy','sorting-decisions' if False else 'local-choices','sorting-decisions',refs,cs,{k:('mass<x','mass<=x') for k in refs},'Consume asteroid masses in increasing order using a 64-bit accumulator. O(n log n).')

# 7. k-avoiding: exhaustive combinations for small n,k; constructive set oracle for large.
def avoid(n,k):
 if n<=5 and k<=8:
  return min(sum(a) for a in itertools.combinations(range(1,n+k+1),n) if all(x+y!=k for x,y in itertools.combinations(a,2)))
 used=set();v=1
 while len(used)<n:
  if k-v not in used:used.add(v)
  v+=1
 return sum(used)
ps=[(5,4),(2,6),(1,1),(1,2),(50,50),(50,1),(50,2)]+[(random.randint(1,5),random.randint(1,8)) for _ in range(16)]
refs=progs('''n,k=map(int,sys.stdin.read().split());take=min(n,k//2);rest=n-take
print(take*(take+1)//2+rest*(2*k+rest-1)//2)''','''int n=f.ni(),k=f.ni(),take=Math.min(n,k/2),rest=n-take;System.out.println(take*(take+1)/2+rest*(2*k+rest-1)/2);''','''int n,k;scanf("%d%d",&n,&k);int take=min(n,k/2),rest=n-take;printf("%d",take*(take+1)/2+rest*(2*k+rest-1)/2);''')
add('determine-the-minimum-sum-of-a-k-avoiding-array','Two integers n and k.','Print the minimum sum.','greedy','local-choices','sorting-decisions',refs,[(f'{n}\n{k}\n',avoid(n,k)) for n,k in ps],{'python':('k//2','(k-1)//2'),'java':('k/2','(k-1)/2'),'c':('k/2','(k-1)/2'),'cpp':('k/2','(k-1)/2')},'Choose the smaller member of each forbidden complementary pair; k/2 itself is permitted because elements are distinct. Then choose values from k upward. O(1).')

# 8. Diagonal order: bucket model versus sorting (row+col, -row) references.
def diagonal(rows):
 buckets=collections.defaultdict(list)
 for i,row in enumerate(rows):
  for j,x in enumerate(row):buckets[i+j].append(x)
 return [x for d in sorted(buckets) for x in reversed(buckets[d])]
def dcase(rows,expected=None):return (str(len(rows))+'\n'+''.join(str(len(r))+' '+line(r)+'\n' for r in rows),line(diagonal(rows) if expected is None else expected))
cs=[dcase([[1,2,3],[4,5,6],[7,8,9]]),dcase([[1,2,3,4,5],[6,7],[8],[9,10,11],[12,13,14,15,16]]),dcase([[1]]),dcase([[1,2,3]]),dcase([[1],[2],[3]])]
for _ in range(14):cs.append(dcase([[random.randint(1,100) for _ in range(random.randint(1,8))] for _ in range(random.randint(1,8))]))
cs.append(dcase([[i] for i in range(1,100001)],range(1,100001)));cs.append(dcase([list(range(1,100001))],range(1,100001)))
refs=progs('''a=list(map(int,sys.stdin.buffer.read().split()));p=1;cells=[]
for i in range(a[0]):
 m=a[p];p+=1
 for j in range(m):cells.append((i+j,-i,a[p+j]))
 p+=m
cells.sort();print(*(v for d,r,v in cells))''','''int n=f.ni();ArrayList<int[]>a=new ArrayList<>();for(int i=0;i<n;i++){int m=f.ni();for(int j=0;j<m;j++)a.add(new int[]{i+j,-i,f.ni()});}a.sort((x,y)->x[0]!=y[0]?Integer.compare(x[0],y[0]):Integer.compare(x[1],y[1]));StringBuilder out=new StringBuilder();for(int[]v:a)out.append(v[2]).append(' ');System.out.println(out);''','''int n,count=0;scanf("%d",&n);Cell*a=(Cell*)malloc(100000*sizeof(Cell));for(int i=0;i<n;i++){int m;scanf("%d",&m);for(int j=0;j<m;j++){a[count].d=i+j;a[count].r=-i;scanf("%d",&a[count++].v);}}qsort(a,count,sizeof(Cell),cellcmp);for(int i=0;i<count;i++)printf("%d ",a[i].v);''',ce='typedef struct {int d,r,v;} Cell; int cellcmp(const void*a,const void*b){const Cell*x=(const Cell*)a,*y=(const Cell*)b;return x->d!=y->d?x->d-y->d:x->r-y->r;}')
add('diagonal-traverse-ii','Number of rows r. For each row: its length followed by its elements. Rows may have different lengths.','Print all elements ordered by increasing row+column index, and within each diagonal by decreasing row index (bottom to top). Indices are zero-based.','sorting','applications','comparison-sort',refs,cs,{'python':('(i+j,-i,','(i+j,i,'),'java':('i+j,-i,','i+j,i,'),'c':('a[count].r=-i','a[count].r=i'),'cpp':('a[count].r=-i','a[count].r=i')},'Order each cell by its diagonal index, breaking ties by decreasing row. O(N log N) time, O(N) space.',desc='Given a possibly ragged 2D array, visit diagonals in increasing order of row+column. Within each diagonal visit cells from the largest row index to the smallest. Return every element exactly once; row and column indices are zero-based.')
# 9. Money: exact unbounded composition DP verifies allocation formula, including forbidden four.
def money(m,c):
 dp=[-10000]*(m+1);dp[0]=0
 for _ in range(c):
  nd=[-10000]*(m+1)
  for t in range(m+1):
   for v in range(1,t+1):
    if v!=4:nd[t]=max(nd[t],dp[t-v]+(v==8))
  dp=nd
 return max(-1,dp[m])
ps=[(20,3),(16,2),(1,2),(4,2),(12,2),(17,2),(200,30),(200,2),(30,30),(31,30)]+[(random.randint(1,45),random.randint(2,8)) for _ in range(12)]
refs=progs('''money,children=map(int,sys.stdin.read().split())
if money<children:print(-1)
else:
 money-=children;k=min(children,money//7);money-=7*k;left=children-k
 if left==0 and money>0:k-=1
 if left==1 and money==3:k-=1
 print(k)''','''int money=f.ni(),children=f.ni();if(money<children){System.out.println(-1);return;}money-=children;int k=Math.min(children,money/7);money-=7*k;int left=children-k;if(left==0&&money>0)k--;if(left==1&&money==3)k--;System.out.println(k);''','''int money,children;scanf("%d%d",&money,&children);if(money<children){printf("-1");return 0;}money-=children;int k=min(children,money/7);money-=7*k;int left=children-k;if(left==0&&money>0)k--;if(left==1&&money==3)k--;printf("%d",k);''')
add('distribute-money-to-maximum-children','money and children.','Print the maximum number of children receiving exactly 8 dollars, or -1 when impossible.','greedy','resource-allocation','resource-allocation',refs,[(f'{m}\n{c}\n',money(m,c)) for m,c in ps],{'python':('left==1 and money==3','left==1 and money==4'),'java':('left==1&&money==3','left==1&&money==4'),'c':('left==1&&money==3','left==1&&money==4'),'cpp':('left==1&&money==3','left==1&&money==4')},'Give everyone one dollar, maximize seven-dollar upgrades, then handle leftover money and the forbidden four-dollar allocation. O(1).')

# 10. Consecutive sets: backtracking choice of all k-subsets for small arrays.
def divide(a,k):
 if not a:return True
 if len(a)%k:return False
 a=tuple(sorted(a))
 @__import__('functools').lru_cache(None)
 def go(a):
  if not a:return True
  for ids in itertools.combinations(range(1,len(a)),k-1):
   ids=(0,)+ids
   if [a[j] for j in ids]==list(range(a[0],a[0]+k)):
    rem=tuple(v for j,v in enumerate(a) if j not in ids)
    if go(rem):return True
  return False
 return go(a)
ps=[([1,2,3,3,4,4,5,6],4),([3,2,1,2,3,4,3,4,5,9,10,11],3),([1,2,3,4],3),([1],1),([1,1,2,2],2),([1,1,2,3],2)]
for _ in range(15):
 n=random.randint(1,9);ps.append(([random.randint(1,6) for _ in range(n)],random.randint(1,n)))
cs=[(arr(a)+str(k)+'\n',str(divide(a,k)).lower()) for a,k in ps];cs.append((arr(list(range(999900001,1000000001)))+'100000\n','true'))
refs=progs('''from collections import Counter
a=list(map(int,sys.stdin.buffer.read().split()));n=a[0];nums=a[1:n+1];k=a[-1];c=Counter(nums);ok=n%k==0
if ok:
 for x in sorted(c):
  take=c[x]
  if take:
   for y in range(x,x+k):
    if c[y]<take:ok=False;break
    c[y]-=take
   if not ok:break
print(str(ok).lower())''','''int n=f.ni();TreeMap<Integer,Integer>c=new TreeMap<>();for(int i=0;i<n;i++){int x=f.ni();c.put(x,c.getOrDefault(x,0)+1);}int k=f.ni();boolean ok=n%k==0;while(ok&&!c.isEmpty()){int x=c.firstKey(),take=c.get(x);for(int y=x;y<x+k;y++){int v=c.getOrDefault(y,0);if(v<take){ok=false;break;}if(v==take)c.remove(y);else c.put(y,v-take);}}System.out.println(ok);''','''int n;scanf("%d",&n);int*a=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++)scanf("%d",&a[i]);int k;scanf("%d",&k);qsort(a,n,sizeof(int),cmp);int*val=(int*)malloc(n*sizeof(int)),*cnt=(int*)calloc(n,sizeof(int)),m=0;for(int i=0;i<n;i++){if(!m||val[m-1]!=a[i])val[m++]=a[i];cnt[m-1]++;}int ok=n%k==0;for(int i=0;i<m&&ok;i++)if(cnt[i]){int take=cnt[i];for(int j=0;j<k;j++){if(i+j>=m||val[i+j]!=val[i]+j||cnt[i+j]<take){ok=0;break;}cnt[i+j]-=take;}}printf("%s",ok?"true":"false");''')
# Mutant refuses equal duplicate multiplicity instead of allowing exact depletion.
add('divide-array-in-sets-of-k-consecutive-numbers','n, then n integers, then k.','Print true if the partition exists, otherwise false.','greedy','local-choices','sorting-decisions',refs,cs,{'python':('c[y]<take','c[y]<=take'),'java':('v<take','v<=take'),'c':('cnt[i+j]<take','cnt[i+j]<=take'),'cpp':('cnt[i+j]<take','cnt[i+j]<=take')},'Every smallest remaining value must begin a group. Consume its multiplicity from each of k successive values. O(n log n) time.')

# 11. Senate: explicit circular ban simulation independent of queue-index references.
def senate(s):
 active=list(s);i=0
 while len(set(active))>1:
  party=active[i];j=(i+1)%len(active)
  while active[j]==party:j=(j+1)%len(active)
  active.pop(j)
  if j<i:i-=1
  i=(i+1)%len(active)
 return 'Radiant' if active[0]=='R' else 'Dire'
ps=['RD','RDD','R','D','DR','RRDDD','DDRRR']+[''.join(random.choice('RD') for _ in range(random.randint(1,20))) for _ in range(17)]
cs=[(s+'\n',senate(s)) for s in ps];cs += [('RD'*5000+'\n','Radiant'),('D'*10000+'\n','Dire')]
refs=progs('''from collections import deque
s=sys.stdin.read().strip();n=len(s);r=deque(i for i,c in enumerate(s) if c=='R');d=deque(i for i,c in enumerate(s) if c=='D')
while r and d:
 a=r.popleft();b=d.popleft()
 if a<b:r.append(a+n)
 else:d.append(b+n)
print('Radiant' if r else 'Dire')''','''String s=f.next();int n=s.length();ArrayDeque<Integer>r=new ArrayDeque<>(),d=new ArrayDeque<>();for(int i=0;i<n;i++)if(s.charAt(i)=='R')r.add(i);else d.add(i);while(!r.isEmpty()&&!d.isEmpty()){int a=r.remove(),b=d.remove();if(a<b)r.add(a+n);else d.add(b+n);}System.out.println(!r.isEmpty()?"Radiant":"Dire");''','''char s[10005];scanf("%s",s);int n=strlen(s),r[20005],d[20005],rh=0,rt=0,dh=0,dt=0;for(int i=0;i<n;i++)if(s[i]=='R')r[rt++]=i;else d[dt++]=i;while(rh<rt&&dh<dt){int a=r[rh++],b=d[dh++];if(a<b)r[rt++]=a+n;else d[dt++]=b+n;}printf("%s",rh<rt?"Radiant":"Dire");''')
add('dota2-senate','Unquoted string of R and D characters.','Print Radiant or Dire, without quotes.','stack-queue','queue','fifo',refs,cs,{k:('a<b','a>b') for k in refs},'Maintain each party in a FIFO queue of future turn indices. The earlier senator bans the later senator and re-enters one round later. O(n).')

# 12. Monsters: exhaustive kill orders, comparing exact integer distances at each minute.
def monsters(d,s):
 n=len(d)
 @__import__('functools').lru_cache(None)
 def go(mask):
  t=mask.bit_count()
  if t==n:return n
  if any(d[i]<=t*s[i] for i in range(n) if not(mask>>i&1)):return t
  return max(go(mask|1<<i) for i in range(n) if not(mask>>i&1))
 return go(0)
ps=[([1,3,4],[1,1,1]),([1,1,2,3],[1,1,1,1]),([3,2,4],[5,3,2]),([1],[100000]),([2,4],[2,2])]
for _ in range(15):
 n=random.randint(1,7);ps.append(([random.randint(1,20) for _ in range(n)],[random.randint(1,5) for _ in range(n)]))
cs=[(arr(d)+line(s)+'\n',monsters(d,s)) for d,s in ps];cs.append((arr(list(range(1,100001)))+line([1]*100000)+'\n',100000));cs.append((arr([100000]*100000)+line([100000]*100000)+'\n',1))
refs=progs('''a=list(map(int,sys.stdin.buffer.read().split()));n=a[0];d=a[1:n+1];s=a[n+1:];dead=sorted((x+y-1)//y for x,y in zip(d,s));ans=0
for i,t in enumerate(dead):
 if t<=i:break
 ans+=1
print(ans)''','''int n=f.ni();int[]d=new int[n],dead=new int[n];for(int i=0;i<n;i++)d[i]=f.ni();for(int i=0;i<n;i++){int s=f.ni();dead[i]=(d[i]+s-1)/s;}Arrays.sort(dead);int ans=0;for(int i=0;i<n;i++){if(dead[i]<=i)break;ans++;}System.out.println(ans);''','''int n;scanf("%d",&n);int*d=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++)scanf("%d",&d[i]);for(int i=0;i<n;i++){int s;scanf("%d",&s);d[i]=(d[i]+s-1)/s;}qsort(d,n,sizeof(int),cmp);int ans=0;for(int i=0;i<n;i++){if(d[i]<=i)break;ans++;}printf("%d",ans);''')
add('eliminate-maximum-number-of-monsters','n, n distances, then n speeds.','Print the maximum number eliminated.','greedy','resource-allocation','scheduling',refs,cs,{'python':('t<=i','t<i'),'java':('dead[i]<=i','dead[i]<i'),'c':('d[i]<=i','d[i]<i'),'cpp':('d[i]<=i','d[i]<i')},'Sort integer arrival deadlines, using ceiling division. A deadline equal to the firing minute already loses. O(n log n).')
# 13. Equal sums: independent per-array DP minimizes changed entries for each reachable sum.
def equal(a,b):
 def costs(a):
  dp={0:0}
  for old in a:
   nd={}
   for sm,c in dp.items():
    for v in range(1,7):nd[sm+v]=min(nd.get(sm+v,10**9),c+(old!=v))
   dp=nd
  return dp
 x,y=costs(a),costs(b);return min((x[s]+y[s] for s in x.keys()&y.keys()),default=-1)
ps=[([1,2,3,4,5,6],[1,1,2,2,2,2]),([1]*7,[6]),([6,6],[1]),([1],[1]),([6],[1]),([2,2],[6])]
for _ in range(15):ps.append(([random.randint(1,6) for _ in range(random.randint(1,7))],[random.randint(1,6) for _ in range(random.randint(1,7))]))
cs=[(arr(a)+arr(b),equal(a,b)) for a,b in ps];cs.append((arr([1]*100000)+arr([6]*100000),100000));cs.append((arr([1]*100000)+arr([6]),-1))
refs=progs('''a=list(map(int,sys.stdin.buffer.read().split()));n=a[0];x=a[1:n+1];m=a[n+1];y=a[n+2:]
if sum(x)>sum(y):x,y=y,x
diff=sum(y)-sum(x);g=sorted([6-v for v in x]+[v-1 for v in y],reverse=True);ans=0
for v in g:
 if diff<=0:break
 diff-=v;ans+=1
print(ans if diff<=0 else -1)''','''int n=f.ni();int[]a=new int[n];int sa=0;for(int i=0;i<n;i++){a[i]=f.ni();sa+=a[i];}int m=f.ni();int[]b=new int[m];int sb=0;for(int i=0;i<m;i++){b[i]=f.ni();sb+=b[i];}if(sa>sb){int[]tmp=a;a=b;b=tmp;int t=sa;sa=sb;sb=t;}int[]cnt=new int[6];for(int x:a)cnt[6-x]++;for(int x:b)cnt[x-1]++;int diff=sb-sa,ans=0;for(int g=5;g>=1&&diff>0;g--){int take=Math.min(cnt[g],(diff+g-1)/g);diff-=take*g;ans+=take;}System.out.println(diff<=0?ans:-1);''','''int n;scanf("%d",&n);int*a=(int*)malloc(n*sizeof(int)),sa=0;for(int i=0;i<n;i++){scanf("%d",&a[i]);sa+=a[i];}int m;scanf("%d",&m);int*b=(int*)malloc(m*sizeof(int)),sb=0;for(int i=0;i<m;i++){scanf("%d",&b[i]);sb+=b[i];}if(sa>sb){int*t=a;a=b;b=t;int z=n;n=m;m=z;z=sa;sa=sb;sb=z;}int cnt[6]={0};for(int i=0;i<n;i++)cnt[6-a[i]]++;for(int i=0;i<m;i++)cnt[b[i]-1]++;int diff=sb-sa,ans=0;for(int g=5;g>=1&&diff>0;g--){int take=min(cnt[g],(diff+g-1)/g);diff-=take*g;ans+=take;}printf("%d",diff<=0?ans:-1);''')
add('equal-sum-arrays-with-minimum-number-of-operations','n, n values of nums1, m, then m values of nums2.','Print the minimum operation count, or -1.','greedy','local-choices','resource-allocation',refs,cs,{'python':('6-v for v in x','5-v for v in x'),'java':('cnt[6-x]++','cnt[5-(x>5?5:x)]++'),'c':('cnt[6-a[i]]++','cnt[5-min(a[i],5)]++'),'cpp':('cnt[6-a[i]]++','cnt[5-min(a[i],5)]++')},'Take the largest available gain in the sum difference first; one change can achieve any gain up to its maximum. O(n+m) with six gain buckets.')

# 14. Final prices: quadratic first-match oracle versus linear monotonic stack references.
def prices(a):
 out=[]
 for i,x in enumerate(a):out.append(x-next((v for v in a[i+1:] if v<=x),0))
 return out
ps=[[8,4,6,2,3],[1,2,3,4,5],[10,1,1,6],[1],[5,5,5],[1000,1,1000]]+[[random.randint(1,20) for _ in range(random.randint(1,30))] for _ in range(14)]+[[1000]*500,list(range(500,0,-1))]
refs=progs('''a=list(map(int,sys.stdin.read().split()))[1:];ans=a[:];st=[]
for i,x in enumerate(a):
 while st and a[st[-1]]>=x:ans[st.pop()]-=x
 st.append(i)
print(*ans)''','''int n=f.ni();int[]a=new int[n],ans=new int[n],st=new int[n];for(int i=0;i<n;i++)ans[i]=a[i]=f.ni();int top=0;for(int i=0;i<n;i++){int x=a[i];while(top>0&&a[st[top-1]]>=x)ans[st[--top]]-=x;st[top++]=i;}for(int v:ans)System.out.print(v+" ");''','''int n,a[500],ans[500],st[500],top=0;scanf("%d",&n);for(int i=0;i<n;i++){scanf("%d",&a[i]);ans[i]=a[i];}for(int i=0;i<n;i++){int x=a[i];while(top>0&&a[st[top-1]]>=x)ans[st[--top]]-=x;st[top++]=i;}for(int i=0;i<n;i++)printf("%d ",ans[i]);''')
add('final-prices-with-a-special-discount-in-a-shop','n, then n prices.','Print the n final prices.','stack-queue','monotonic-stack','monotonic-increasing-stack',refs,[(arr(a),line(prices(a))) for a in ps],{k:('>=x','>x') for k in refs},'Keep unresolved indices on a monotonic stack; the first value no larger than a price resolves its discount. O(n).')

# 15. Latest group: explicit bit-array scanning oracle versus endpoint component sizes.
def group(a,m):
 bits=[0]*len(a);ans=-1
 for step,x in enumerate(a,1):
  bits[x-1]=1;runs=[len(s) for s in ''.join(map(str,bits)).split('0')]
  if m in runs:ans=step
 return ans
ps=[([3,5,1,2,4],1),([3,1,5,4,2],2),([1],1),([1,2,3],3),([2,1,3],1)]
for _ in range(16):
 n=random.randint(1,18);a=list(range(1,n+1));random.shuffle(a);ps.append((a,random.randint(1,n)))
cs=[(arr(a)+str(m)+'\n',group(a,m)) for a,m in ps];cs.append((arr(list(range(1,100001)))+'50000\n',50000));cs.append((arr(list(range(100000,0,-1)))+'100000\n',100000))
refs=progs('''v=list(map(int,sys.stdin.buffer.read().split()));n=v[0];a=v[1:n+1];m=v[-1];length=[0]*(n+2);count=0;ans=-1
for step,x in enumerate(a,1):
 l=length[x-1];r=length[x+1];count-=l==m;count-=r==m;total=l+r+1;length[x-l]=length[x+r]=total;count+=total==m
 if count:ans=step
print(ans)''','''int n=f.ni();int[]a=new int[n],len=new int[n+2];for(int i=0;i<n;i++)a[i]=f.ni();int m=f.ni(),count=0,ans=-1;for(int i=0;i<n;i++){int x=a[i],l=len[x-1],r=len[x+1];if(l==m)count--;if(r==m)count--;int total=l+r+1;len[x-l]=len[x+r]=total;if(total==m)count++;if(count>0)ans=i+1;}System.out.println(ans);''','''int n;scanf("%d",&n);int*a=(int*)malloc(n*sizeof(int)),*len=(int*)calloc(n+2,sizeof(int));for(int i=0;i<n;i++)scanf("%d",&a[i]);int m;scanf("%d",&m);int count=0,ans=-1;for(int i=0;i<n;i++){int x=a[i],l=len[x-1],r=len[x+1];if(l==m)count--;if(r==m)count--;int total=l+r+1;len[x-l]=len[x+r]=total;if(total==m)count++;if(count>0)ans=i+1;}printf("%d",ans);''')
add('find-latest-group-of-size-m','n, the n-element permutation arr, then m.','Print the latest one-based step with a maximal group of exactly m ones, or -1.','dsu','dynamic-components','connectivity',refs,cs,{'python':('count-=l==m','count-=False'),'java':('if(l==m)count--;','if(false)count--;'),'c':('if(l==m)count--;','if(0)count--;'),'cpp':('if(l==m)count--;','if(0)count--;')},'Merge adjacent components on each activation. Store the length at both endpoints and maintain the number of size-m components. O(n) time.')

# 16. Special substring: enumerate all substrings and count exact strings for small s.
def special(s):
 counts=collections.Counter(s[i:j] for i in range(len(s)) for j in range(i+1,len(s)+1) if len(set(s[i:j]))==1)
 return max((len(x) for x,c in counts.items() if c>=3),default=-1)
ps=['aaaa','abcdef','abcaba','aaa','aba','aabaabb','aaaaabaaaaa']+[''.join(random.choice('abc') for _ in range(random.randint(3,20))) for _ in range(18)]
cs=[(s+'\n',special(s)) for s in ps];cs.append(('a'*500000+'\n',499998));cs.append(('ab'*250000+'\n',1))
refs=progs('''s=sys.stdin.read().strip();runs=[[] for _ in range(26)];i=0
while i<len(s):
 j=i+1
 while j<len(s) and s[j]==s[i]:j+=1
 runs[ord(s[i])-97].append(j-i);i=j
ans=-1
for a in runs:
 a=sorted(a,reverse=True)+[0,0,0];x,y,z=a[:3];ans=max(ans,x-2,min(x-1,y),z)
print(ans if ans>0 else -1)''','''String s=f.next();int[][]top=new int[26][3];for(int i=0;i<s.length();){int j=i+1;while(j<s.length()&&s.charAt(j)==s.charAt(i))j++;int c=s.charAt(i)-'a',v=j-i;for(int k=0;k<3;k++)if(v>top[c][k]){int t=top[c][k];top[c][k]=v;v=t;}i=j;}int ans=-1;for(int[]a:top)ans=Math.max(ans,Math.max(a[0]-2,Math.max(Math.min(a[0]-1,a[1]),a[2])));System.out.println(ans>0?ans:-1);''','''char*s=(char*)malloc(500005);scanf("%s",s);int n=strlen(s),top[26][3]={{0}};for(int i=0;i<n;){int j=i+1;while(j<n&&s[j]==s[i])j++;int c=s[i]-'a',v=j-i;for(int k=0;k<3;k++)if(v>top[c][k]){int t=top[c][k];top[c][k]=v;v=t;}i=j;}int ans=-1;for(int c=0;c<26;c++){int*a=top[c];ans=max(ans,max(a[0]-2,max(min(a[0]-1,a[1]),a[2])));}printf("%d",ans>0?ans:-1);''')
add('find-longest-special-substring-that-occurs-thrice-ii','Unquoted lowercase string s.','Print the longest length or -1. Overlapping occurrences count separately.','sliding-window','frequency-window','frequency-window',refs,cs,{'python':('x-2','x-1'),'java':('a[0]-2','a[0]-1'),'c':('a[0]-2','a[0]-1'),'cpp':('a[0]-2','a[0]-1')},'Only the three longest runs of each character matter: three occurrences from one run, two runs, or three runs. O(n) time and constant auxiliary space in the fixed-top-three implementation.')

# 17. Jobs: exhaustive assignments for small arrays.
def jobs(a,b):return min(max((x+y-1)//y for x,y in zip(a,p)) for p in itertools.permutations(b))
ps=[([5,2,4],[1,7,5]),([3,18,15,9],[6,5,1,3]),([1],[100000]),([100000],[1]),([2,3],[2,3])]
for _ in range(14):
 n=random.randint(1,7);ps.append(([random.randint(1,25) for _ in range(n)],[random.randint(1,12) for _ in range(n)]))
cs=[(arr(a)+line(b)+'\n',jobs(a,b)) for a,b in ps];cs.append((arr([100000]*100000)+line([1]*100000)+'\n',100000));cs.append((arr(list(range(1,100001)))+line(list(range(100000,0,-1)))+'\n',1))
refs=progs('''v=list(map(int,sys.stdin.buffer.read().split()));n=v[0];a=sorted(v[1:n+1]);b=sorted(v[n+1:]);print(max((x+y-1)//y for x,y in zip(a,b)))''','''int n=f.ni();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=f.ni();for(int i=0;i<n;i++)b[i]=f.ni();Arrays.sort(a);Arrays.sort(b);int ans=0;for(int i=0;i<n;i++)ans=Math.max(ans,(a[i]+b[i]-1)/b[i]);System.out.println(ans);''','''int n;scanf("%d",&n);int*a=(int*)malloc(n*sizeof(int)),*b=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++)scanf("%d",&a[i]);for(int i=0;i<n;i++)scanf("%d",&b[i]);qsort(a,n,sizeof(int),cmp);qsort(b,n,sizeof(int),cmp);int ans=0;for(int i=0;i<n;i++)ans=max(ans,(a[i]+b[i]-1)/b[i]);printf("%d",ans);''')
add('find-minimum-time-to-finish-all-jobs-ii','n, n job sizes, then n worker daily capacities.','Print the minimum number of whole days to finish all jobs.','greedy','resource-allocation','sorting-decisions',refs,cs,{'python':('(x+y-1)//y','x//y'),'java':('(a[i]+b[i]-1)/b[i]','a[i]/b[i]'),'c':('(a[i]+b[i]-1)/b[i]','a[i]/b[i]'),'cpp':('(a[i]+b[i]-1)/b[i]','a[i]/b[i]')},'Sort jobs and worker capacities in the same order. The maximum ceiling ratio is minimized by this matching. O(n log n).')

# 18. Doubled array: exhaustive selection of the original half for small changed arrays.
def original(a):
 if len(a)%2:return []
 target=collections.Counter(a)
 for ids in itertools.combinations(range(len(a)),len(a)//2):
  b=[a[i] for i in ids]
  if collections.Counter(b+[2*x for x in b])==target:return sorted(b)
 return []
def oout(a):return str(len(a))+'\n'+line(a)
ps=[[1,3,4,2,6,8],[6,3,0,1],[0],[0,0],[0,0,0,0],[1,2,2,4],[0,1,2,0],[2,4,4,8]]
for _ in range(15):
 if random.randrange(2):
  b=[random.randint(0,8) for _ in range(random.randint(1,5))];a=b+[2*x for x in b];random.shuffle(a)
 else:a=[random.randint(0,16) for _ in range(random.randint(1,10))]
 ps.append(a)
cs=[(arr(a),oout(original(a))) for a in ps];cs.append((arr([0]*100000),oout([0]*50000)));cs.append((arr([50000]*50000+[100000]*50000),oout([50000]*50000)))
refs=progs('''v=list(map(int,sys.stdin.buffer.read().split()));n=v[0];a=v[1:];freq=[0]*200001
for x in a:freq[x]+=1
out=[];ok=n%2==0
if ok:
 for x in range(100001):
  while freq[x]:
   freq[x]-=1
   if freq[2*x]==0:ok=False;break
   freq[2*x]-=1;out.append(x)
  if not ok:break
if not ok:out=[]
print(len(out));print(*out)''','''int n=f.ni();int[]cnt=new int[200001];for(int i=0;i<n;i++)cnt[f.ni()]++;ArrayList<Integer>out=new ArrayList<>();boolean ok=n%2==0;for(int x=0;x<=100000&&ok;x++)while(cnt[x]>0){cnt[x]--;if(cnt[2*x]==0){ok=false;break;}cnt[2*x]--;out.add(x);}if(!ok)out.clear();System.out.println(out.size());StringBuilder s=new StringBuilder();for(int x:out)s.append(x).append(' ');System.out.println(s);''','''int n;scanf("%d",&n);int*cnt=(int*)calloc(200001,sizeof(int)),*out=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++){int x;scanf("%d",&x);cnt[x]++;}int size=0,ok=n%2==0;for(int x=0;x<=100000&&ok;x++)while(cnt[x]>0){cnt[x]--;if(cnt[2*x]==0){ok=0;break;}cnt[2*x]--;out[size++]=x;}if(!ok)size=0;printf("%d\n",size);for(int i=0;i<size;i++)printf("%d ",out[i]);''')
add('find-original-array-from-doubled-array','n, then n changed values.','Print the original length followed by the original elements in nondecreasing order. If impossible, print 0 only. Sorting is required only to make output deterministic.','greedy','local-choices','sorting-decisions',refs,cs,{'python':('range(100001)','range(1,100001)'),'java':('int x=0;x<=100000','int x=1;x<=100000'),'c':('int x=0;x<=100000','int x=1;x<=100000'),'cpp':('int x=0;x<=100000','int x=1;x<=100000')},'Consume the smallest remaining value together with its double. Zero consumes two copies of itself. O(n+value bound).')

out=pathlib.Path(__file__).resolve().parents[1]/'intermediateLegacyRepairBatch10B.v1.js'
out.write_text('// Generated deterministically by support/build10B.py from original canonical records.\n// Expected outputs use exhaustive independent models or documented mathematical large cases.\nmodule.exports.intermediateLegacyRepairBatch10B = '+json.dumps(items,ensure_ascii=False,separators=(',',':'))+';\n')
print(json.dumps({'specs':len(items),'cases':sum(len(x['testCases']) for x in items),'file':str(out)}))
