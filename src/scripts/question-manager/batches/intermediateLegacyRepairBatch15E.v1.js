const { buildIntSpec } = require('./intermediateLegacyRepairBatch14F.v1');
const intermediateLegacyRepairBatch15E = [];
const originFile = 'intermediateLegacyRepairBatch15E.v1.js';
let seed = 15052027;
const rand = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n);

// Exhaustively assign each bit column's fixed number of set bits for p <= 3.
{
  const oracle = p => {
    if (p > 3) {
      // Pair each x with its bitwise complement. Each pair contributes (2^p-2),
      // while the all-ones value remains. Evaluate with BigInt in this independent generator.
      const mod=1000000007n, max=(1n<<BigInt(p))-1n;let base=(max-1n)%mod,exp=(1n<<BigInt(p-1))-1n,value=1n;
      while(exp){if(exp&1n)value=value*base%mod;base=base*base%mod;exp>>=1n;}
      return String(value*(max%mod)%mod);
    }
    const n=(1<<p)-1, count=1<<(p-1), rows=Array(n).fill(0);let best=null;
    const assign=bit=>{if(bit===p){let prod=1n;for(const v of rows){if(!v)return;prod*=BigInt(v);}if(best===null||prod<best)best=prod;return;}
      const choose=(start,left,mask)=>{if(!left){for(let i=0;i<n;i++)if(mask&(1<<i))rows[i]|=1<<bit;assign(bit+1);for(let i=0;i<n;i++)if(mask&(1<<i))rows[i]&=~(1<<bit);return;}
        for(let i=start;i<=n-left;i++)choose(i+1,left-1,mask|(1<<i));};choose(0,count,0);};
    assign(0);return String(best%1000000007n);
  };
  const pairs=[1,2,3,4,5,6,7,8,10,20,32,50,60];
  const rs={
    python:`import sys\np=int(sys.stdin.read());mod=1000000007;m=(1<<p)-1;print((m%mod)*pow((m-1)%mod,(1<<(p-1))-1,mod)%mod)\n`,
    java:`import java.util.*;public class Solution{static long mod=1000000007L;static long pow(long a,long e){long r=1;while(e>0){if((e&1)!=0)r=r*a%mod;a=a*a%mod;e>>=1;}return r;}public static void main(String[]z){Scanner s=new Scanner(System.in);int p=s.nextInt();long m=(1L<<p)-1;System.out.println((m%mod)*pow((m-1)%mod,(1L<<(p-1))-1)%mod);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;const long long mod=1000000007;long long power(long long a,long long e){long long r=1;while(e){if(e&1)r=r*a%mod;a=a*a%mod;e>>=1;}return r;}int main(){int p;cin>>p;long long m=(1LL<<p)-1;cout<<(m%mod)*power((m-1)%mod,(1LL<<(p-1))-1)%mod<<'\\n';}`,
    c:`#include <stdio.h>\nconst long long mod=1000000007LL;long long power(long long a,long long e){long long r=1;while(e){if(e&1)r=r*a%mod;a=a*a%mod;e>>=1;}return r;}int main(){int p;scanf("%d",&p);long long m=(1LL<<p)-1;printf("%lld\\n",(m%mod)*power((m-1)%mod,(1LL<<(p-1))-1)%mod);}`,
  };
  intermediateLegacyRepairBatch15E.push(buildIntSpec({slug:'minimum-non-zero-product-of-the-array-elements',title:'Minimum Non-Zero Product of the Array Elements',
    description:'The array initially contains every integer from 1 through 2^p-1. You may repeatedly swap bits at the same position between two array elements. Find the smallest positive product achievable, then print it modulo 1000000007. Minimize the product before taking the modulo.',
    inputFormat:'One integer p.',outputFormat:'Print one integer modulo 1000000007.',constraints:['1 <= p <= 60'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:6,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('(1<<(p-1))-1','(1<<(p-1))'),java:rs.java.replace('(1L<<(p-1))-1','(1L<<(p-1))'),cpp:rs.cpp.replace('(1LL<<(p-1))-1','(1LL<<(p-1))'),c:rs.c.replace('(1LL<<(p-1))-1','(1LL<<(p-1))')},
    pairs,makeCase:p=>({input:`${p}\n`,output:oracle(p)}),explanations:['Only the value 1 is present, so the product is 1.','An optimal bit arrangement has product 6.'],originFile,
  }));
}

{
  const oracle=a=>{const remaining=a.slice(),out=[];while(remaining.length){let i=remaining.indexOf(Math.min(...remaining));const first=remaining.splice(i,1)[0];i=remaining.indexOf(Math.min(...remaining));const second=remaining.splice(i,1)[0];out.push(second,first);}return out.join(' ');};
  const pairs=[[5,4,2,3],[2,5],[1,1],[100,1,100,1]];
  for(let i=0;i<18;i++)pairs.push(Array.from({length:2*(1+rand(15))},()=>1+rand(100)));
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));a=sorted(d[1:1+d[0]]);out=[]\nfor i in range(0,len(a),2):out.extend((a[i+1],a[i]))\nprint(*out)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=s.nextInt();Arrays.sort(a);for(int i=0;i<n;i+=2){if(i>0)System.out.print(" ");System.out.print(a[i+1]+" "+a[i]);}System.out.println();}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;vector<int>a(n);for(int&x:a)cin>>x;sort(a.begin(),a.end());for(int i=0;i<n;i+=2)cout<<(i?" ":"")<<a[i+1]<<" "<<a[i];cout<<'\\n';}`,
    c:`#include <stdio.h>\n#include <stdlib.h>\nint a[105];int cmp(const void*x,const void*y){int p=*(const int*)x,q=*(const int*)y;return (p>q)-(p<q);}int main(){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&a[i]);qsort(a,n,sizeof(int),cmp);for(int i=0;i<n;i+=2)printf(i?" %d %d":"%d %d",a[i+1],a[i]);puts("");}`,
  };
  intermediateLegacyRepairBatch15E.push(buildIntSpec({slug:'minimum-number-game',title:'Minimum Number Game',
    description:'In each round, Alice removes the smallest remaining number, then Bob removes the smallest remaining number. Append Bob’s number followed by Alice’s number. Continue until the even-length array is empty, then output the appended sequence.',
    inputFormat:'Line 1 contains even n. Line 2 contains n integers.',outputFormat:'Print the n resulting integers separated by spaces.',
    constraints:['2 <= n <= 100','n is even','1 <= nums[i] <= 100'],
    primaryTopicId:'heaps',subtopicId:'heaps.priority-queue',difficultyScore:3,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('a[i+1],a[i]','a[i],a[i+1]'),java:rs.java.replace('a[i+1]+" "+a[i]','a[i]+" "+a[i+1]'),cpp:rs.cpp.replace('a[i+1]<<" "<<a[i]','a[i]<<" "<<a[i+1]'),c:rs.c.replace('a[i+1],a[i]','a[i],a[i+1]')},
    pairs,makeCase:a=>({input:`${a.length}\n${a.join(' ')}\n`,output:oracle(a)}),explanations:['Sorted pairs (2,3) and (4,5) are output in reversed order.','Bob appends 5 before Alice appends 2.'],originFile,
  }));
}

// Enumerate multisets of added coin values for small targets and check subset sums directly.
{
  const oracle=(coins,target)=>{
    const covers=added=>{let reach=1n;for(const v of [...coins,...added])reach|=reach<<BigInt(v);for(let x=1;x<=target;x++)if(!(reach&(1n<<BigInt(x))))return false;return true;};
    for(let count=0;count<=5;count++){const chosen=[];const search=(start,left)=>{if(!left)return covers(chosen);for(let v=start;v<=target;v++){chosen.push(v);if(search(v,left-1))return true;chosen.pop();}return false;};if(search(1,count))return count;}throw new Error('Oracle depth exceeded');
  };
  const pairs=[[[1,4,10],19],[[1,4,10,5,7,19],19],[[1,1,1],20],[[1],1],[[2],3],[[3,8],10]];
  for(let i=0;i<10;i++){const target=1+rand(12);pairs.push([Array.from({length:1+rand(5)},()=>1+rand(target)),target]);}
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=sorted(d[1:1+n]);target=d[1+n];reach=1;ans=0;i=0\nwhile reach<=target:\n    if i<n and a[i]<=reach:reach+=a[i];i+=1\n    else:reach+=reach;ans+=1\nprint(ans)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=s.nextInt();long target=s.nextLong();Arrays.sort(a);long reach=1;int ans=0,i=0;while(reach<=target){if(i<n&&a[i]<=reach)reach+=a[i++];else{reach+=reach;ans++;}}System.out.println(ans);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;vector<long long>a(n);for(auto&x:a)cin>>x;long long target;cin>>target;sort(a.begin(),a.end());long long reach=1;int ans=0,i=0;while(reach<=target){if(i<n&&a[i]<=reach)reach+=a[i++];else{reach+=reach;ans++;}}cout<<ans<<'\\n';}`,
    c:`#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];int cmp(const void*x,const void*y){long long p=*(const long long*)x,q=*(const long long*)y;return (p>q)-(p<q);}int main(){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%lld",&a[i]);long long target;scanf("%lld",&target);qsort(a,n,sizeof(long long),cmp);long long reach=1;int ans=0,i=0;while(reach<=target){if(i<n&&a[i]<=reach)reach+=a[i++];else{reach+=reach;ans++;}}printf("%d\\n",ans);}`,
  };
  intermediateLegacyRepairBatch15E.push(buildIntSpec({slug:'minimum-number-of-coins-to-be-added',title:'Minimum Number of Coins to be Added',
    description:'Each existing coin may be used at most once in a subsequence sum. Add the fewest coins with positive integer values so every sum from 1 through target can be formed.',
    inputFormat:'Line 1 contains n. Line 2 contains n coin values. Line 3 contains target.',outputFormat:'Print one nonnegative integer.',
    constraints:['1 <= n <= 100000','1 <= target <= 100000','1 <= coins[i] <= target'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:5,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('reach+=reach;ans+=1','reach+=reach+1;ans+=1'),java:rs.java.replace('reach+=reach;ans++','reach+=reach+1;ans++'),cpp:rs.cpp.replace('reach+=reach;ans++','reach+=reach+1;ans++'),c:rs.c.replace('reach+=reach;ans++','reach+=reach+1;ans++')},
    pairs,makeCase:([a,t])=>({input:`${a.length}\n${a.join(' ')}\n${t}\n`,output:oracle(a,t)}),
    explanations:['Add two coin values to cover every sum through 19.','One additional coin suffices.'],originFile,
  }));
}

module.exports = { intermediateLegacyRepairBatch15E };
