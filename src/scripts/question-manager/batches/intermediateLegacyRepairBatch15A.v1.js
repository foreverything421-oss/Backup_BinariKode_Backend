const { buildIntSpec } = require('./intermediateLegacyRepairBatch14F.v1');
const intermediateLegacyRepairBatch15A = [];
const originFile = 'intermediateLegacyRepairBatch15A.v1.js';
let seed = 15012027;
const rand = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n);

// The small-case oracles deliberately enumerate choices rather than reuse the reference algorithms.
{
  const oracle = a => {
    if (a.length <= 4) return 0;
    let best = Infinity;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      for (let k = j + 1; k < a.length; k++) {
        const kept = a.filter((_, p) => p !== i && p !== j && p !== k);
        best = Math.min(best, Math.max(...kept) - Math.min(...kept));
      }
    }
    return best;
  };
  const pairs = [[5, 3, 2, 4], [1, 5, 0, 10, 14], [3, 100, 20], [1, 2, 3, 4, 5], [-1000000000, 0, 1000000000, 999999999, -999999999]];
  for (let i = 0; i < 16; i++) pairs.push(Array.from({ length: 5 + rand(5) }, () => rand(41) - 20));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()));a=sorted(d[1:1+d[0]]);n=len(a)\nprint(0 if n<=4 else min(a[n-4+i]-a[i] for i in range(4)))\n`,
    java: `import java.util.*; public class Solution { public static void main(String[] z){Scanner s=new Scanner(System.in);int n=s.nextInt();long[] a=new long[n];for(int i=0;i<n;i++)a[i]=s.nextLong();Arrays.sort(a);long ans=0;if(n>4){ans=Long.MAX_VALUE;for(int i=0;i<4;i++)ans=Math.min(ans,a[n-4+i]-a[i]);}System.out.println(ans);}}`,
    cpp: `#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;vector<long long>a(n);for(auto &x:a)cin>>x;sort(a.begin(),a.end());long long ans=0;if(n>4){ans=LLONG_MAX;for(int i=0;i<4;i++)ans=min(ans,a[n-4+i]-a[i]);}cout<<ans<<'\\n';}`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];int cmp(const void*x,const void*y){long long p=*(const long long*)x,q=*(const long long*)y;return (p>q)-(p<q);}int main(){int n;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%lld",&a[i]);qsort(a,n,sizeof(long long),cmp);long long ans=0;if(n>4){ans=4000000000LL;for(int i=0;i<4;i++){long long v=a[n-4+i]-a[i];if(v<ans)ans=v;}}printf("%lld\\n",ans);}`,
  };
  intermediateLegacyRepairBatch15A.push(buildIntSpec({
    slug: 'minimum-difference-between-largest-and-smallest-value-in-three-moves', title: 'Minimum Difference Between Largest and Smallest Value in Three Moves',
    description: 'Given n integers, change the value of at most three elements to arbitrary integers. Print the smallest possible difference between the maximum and minimum final values.',
    inputFormat: 'Line 1 contains n. Line 2 contains n space-separated integers.', outputFormat: 'Print one nonnegative integer.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= nums[i] <= 1000000000'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['sorting-decisions'], difficultyScore: 5,
    referenceSolutions: rs, extraWrongSolutions: {
      python: rs.python.replace('n-4+i', 'n-3+i'),
      java: rs.java.replace('n-4+i', 'n-3+i'),
      cpp: rs.cpp.replace('n-4+i', 'n-3+i'),
      c: rs.c.replace('n-4+i', 'n-3+i'),
    }, pairs, makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: oracle(a) }),
    explanations: ['At most three changes make all four values equal.', 'Keep the values 0 and 1 and change the other three.'], originFile,
  }));
}

{
  const oracle = (top, bottom) => {
    let best = Infinity;
    for (let target = 1; target <= 6; target++) for (let row = 0; row < 2; row++) {
      let cost = 0, possible = true;
      for (let i = 0; i < top.length; i++) {
        const keep = row === 0 ? top[i] : bottom[i], flip = row === 0 ? bottom[i] : top[i];
        if (keep !== target && flip !== target) { possible = false; break; }
        if (keep !== target) cost++;
      }
      if (possible) best = Math.min(best, cost);
    }
    return best === Infinity ? -1 : best;
  };
  const pairs = [ [[2,1,2,4,2,2],[5,2,6,2,3,2]], [[3,5,1,2,3],[3,6,3,3,4]], [[2,3,4,1,1],[1,1,1,2,3]], [[1,1],[2,2]], [[1,2],[2,1]], [[3,3,3],[3,3,3]] ];
  for (let i = 0; i < 17; i++) { const n = 2 + rand(11); pairs.push([Array.from({length:n},()=>1+rand(6)),Array.from({length:n},()=>1+rand(6))]); }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];top=d[1:1+n];m=d[1+n];bottom=d[2+n:2+n+m];ans=n+1\nfor v in range(1,7):\n    ct=cb=0\n    for a,b in zip(top,bottom):\n        if a!=v and b!=v:ct=cb=n+1;break\n        ct+=a!=v;cb+=b!=v\n    ans=min(ans,ct,cb)\nprint(-1 if ans>n else ans)\n`,
    java: `import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=s.nextInt();int m=s.nextInt();int[]b=new int[m];for(int i=0;i<m;i++)b[i]=s.nextInt();int ans=n+1;for(int v=1;v<=6;v++){int x=0,y=0;for(int i=0;i<n;i++){if(a[i]!=v&&b[i]!=v){x=y=n+1;break;}if(a[i]!=v)x++;if(b[i]!=v)y++;}ans=Math.min(ans,Math.min(x,y));}System.out.println(ans>n?-1:ans);}}`,
    cpp: `#include <bits/stdc++.h>\nusing namespace std;int main(){int n,m;cin>>n;vector<int>a(n);for(int&x:a)cin>>x;cin>>m;vector<int>b(m);for(int&x:b)cin>>x;int ans=n+1;for(int v=1;v<=6;v++){int x=0,y=0;for(int i=0;i<n;i++){if(a[i]!=v&&b[i]!=v){x=y=n+1;break;}x+=a[i]!=v;y+=b[i]!=v;}ans=min({ans,x,y});}cout<<(ans>n?-1:ans)<<'\\n';}`,
    c: `#include <stdio.h>\nint a[20005],b[20005];int main(){int n,m;scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&a[i]);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",&b[i]);int ans=n+1;for(int v=1;v<=6;v++){int x=0,y=0;for(int i=0;i<n;i++){if(a[i]!=v&&b[i]!=v){x=y=n+1;break;}x+=a[i]!=v;y+=b[i]!=v;}if(x<ans)ans=x;if(y<ans)ans=y;}printf("%d\\n",ans>n?-1:ans);}`,
  };
  intermediateLegacyRepairBatch15A.push(buildIntSpec({
    slug: 'minimum-domino-rotations-for-equal-row', title: 'Minimum Domino Rotations For Equal Row',
    description: 'Each domino has a top and bottom value from 1 to 6. A rotation swaps its two values. Find the fewest rotations needed to make every value in either the top row or the bottom row equal. Print -1 if this cannot be done.',
    inputFormat: 'Line 1 contains n. Line 2 contains n top values. Line 3 contains n. Line 4 contains n bottom values.', outputFormat: 'Print the minimum rotation count, or -1.',
    constraints: ['2 <= n <= 20000', 'tops.length = bottoms.length = n', '1 <= tops[i], bottoms[i] <= 6'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['sorting-decisions'], difficultyScore: 5,
    referenceSolutions: rs, extraWrongSolutions: {
      python: rs.python.replace('ans=min(ans,ct,cb)', 'ans=min(ans,ct)'),
      java: rs.java.replace('Math.min(x,y)', 'x'),
      cpp: rs.cpp.replace('min({ans,x,y})', 'min(ans,x)'),
      c: rs.c.replace('if(y<ans)ans=y;', ''),
    }, pairs, makeCase: ([a,b]) => ({input:`${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`,output:oracle(a,b)}),
    explanations: ['Rotate the second and fourth dominoes to make the top row all 2.', 'No value appears on every domino.'], originFile,
  }));
}

{
  const pairs = [[[1,-1,1],3,-4],[[1,-10,9,1],100,0],[[0],1,0],[[1],1,1000000000],[[-1000000],1000000,-1000000000]];
  for(let i=0;i<18;i++){const limit=1+rand(20),n=1+rand(10);pairs.push([Array.from({length:n},()=>rand(2*limit+1)-limit),limit,rand(201)-100]);}
  const oracle=(a,limit,goal)=>{let diff=Math.abs(goal-a.reduce((p,x)=>p+x,0));let count=0;while(diff>0){diff-=Math.min(diff,limit);count++;}return count;};
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];limit=d[1+n];goal=d[2+n];diff=abs(goal-sum(a));print((diff+limit-1)//limit)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt();long sum=0;for(int i=0;i<n;i++)sum+=s.nextLong();long limit=s.nextLong(),goal=s.nextLong(),diff=Math.abs(goal-sum);System.out.println((diff+limit-1)/limit);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n;cin>>n;long long sum=0,x,limit,goal;for(int i=0;i<n;i++){cin>>x;sum+=x;}cin>>limit>>goal;long long diff=llabs(goal-sum);cout<<(diff+limit-1)/limit<<'\\n';}`,
    c:`#include <stdio.h>\n#include <stdlib.h>\nint main(){int n;scanf("%d",&n);long long sum=0,x,limit,goal;for(int i=0;i<n;i++){scanf("%lld",&x);sum+=x;}scanf("%lld%lld",&limit,&goal);long long diff=llabs(goal-sum);printf("%lld\\n",(diff+limit-1)/limit);}`,
  };
  intermediateLegacyRepairBatch15A.push(buildIntSpec({slug:'minimum-elements-to-add-to-form-a-given-sum',title:'Minimum Elements to Add to Form a Given Sum',
    description:'Given an array nums, a positive limit and a goal, append as few integers as possible so that the array sum becomes goal. Each appended integer must have absolute value at most limit. Print that minimum count.',
    inputFormat:'Line 1 contains n. Line 2 contains n integers. Line 3 contains limit. Line 4 contains goal.',outputFormat:'Print one nonnegative integer.',
    constraints:['1 <= n <= 100000','1 <= limit <= 1000000','-limit <= nums[i] <= limit','-1000000000 <= goal <= 1000000000'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:4,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('diff+limit-1','diff'),java:rs.java.replace('diff+limit-1','diff'),cpp:rs.cpp.replace('diff+limit-1','diff'),c:rs.c.replace('diff+limit-1','diff')},
    pairs,makeCase:([a,l,g])=>({input:`${a.length}\n${a.join(' ')}\n${l}\n${g}\n`,output:oracle(a,l,g)}),explanations:['The sum must decrease by 5, requiring two numbers of magnitude at most 3.','One added value of -1 reaches zero.'],originFile,
  }));
}

{
  const pairs=[[[3,2,0,1,0],[6,5,0]],[[2,0,2,0],[1,4]],[[0],[0]],[[0],[1]],[[1],[0]],[[0,0],[5]],[[1000000],[0]]];
  for(let i=0;i<16;i++)pairs.push([Array.from({length:1+rand(8)},()=>rand(12)),Array.from({length:1+rand(8)},()=>rand(12))]);
  const oracle=(a,b)=>{const s=a.reduce((p,x)=>p+x,0),t=b.reduce((p,x)=>p+x,0),z=a.filter(x=>x===0).length,w=b.filter(x=>x===0).length;const x=s+z,y=t+w;if(!z&&!w)return s===t?s:-1;if(!z)return s>=y?s:-1;if(!w)return t>=x?t:-1;return Math.max(x,y);};
  const rs={
    python:`import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m];x=sum(a)+a.count(0);y=sum(b)+b.count(0);print(-1 if (0 not in a and x<y) or (0 not in b and y<x) else max(x,y))\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);int n=s.nextInt();long x=0,y=0;int a=0,b=0;for(int i=0;i<n;i++){int v=s.nextInt();x+=v;if(v==0)a++;}int m=s.nextInt();for(int i=0;i<m;i++){int v=s.nextInt();y+=v;if(v==0)b++;}x+=a;y+=b;System.out.println((a==0&&x<y)||(b==0&&y<x)?-1:Math.max(x,y));}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){int n,m,v,a=0,b=0;long long x=0,y=0;cin>>n;for(int i=0;i<n;i++){cin>>v;x+=v;a+=v==0;}cin>>m;for(int i=0;i<m;i++){cin>>v;y+=v;b+=v==0;}x+=a;y+=b;cout<<(((a==0&&x<y)||(b==0&&y<x))?-1:max(x,y))<<'\\n';}`,
    c:`#include <stdio.h>\nint main(){int n,m,v,a=0,b=0;long long x=0,y=0;scanf("%d",&n);for(int i=0;i<n;i++){scanf("%d",&v);x+=v;a+=v==0;}scanf("%d",&m);for(int i=0;i<m;i++){scanf("%d",&v);y+=v;b+=v==0;}x+=a;y+=b;printf("%lld\\n",((a==0&&x<y)||(b==0&&y<x))?-1:(x>y?x:y));}`,
  };
  intermediateLegacyRepairBatch15A.push(buildIntSpec({slug:'minimum-equal-sum-of-two-arrays-after-replacing-zeros',title:'Minimum Equal Sum of Two Arrays After Replacing Zeros',
    description:'Replace every zero in two integer arrays with a strictly positive integer. Print the smallest sum that both arrays can have, or -1 if no equal sum is possible.',
    inputFormat:'Line 1 contains n. Line 2 contains n elements of nums1. Line 3 contains m. Line 4 contains m elements of nums2.',outputFormat:'Print one integer: the minimum common sum or -1.',
    constraints:['1 <= n,m <= 100000','0 <= nums1[i],nums2[i] <= 1000000'],primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:5,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('max(x,y)','min(x,y)'),java:rs.java.replace('Math.max(x,y)','Math.min(x,y)'),cpp:rs.cpp.replace('max(x,y)','min(x,y)'),c:rs.c.replace('x>y?x:y','x<y?x:y')},
    pairs,makeCase:([a,b])=>({input:`${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`,output:oracle(a,b)}),explanations:['The smallest common sum is 12.','The second array has fixed sum 5, below the first array minimum 6.'],originFile,
  }));
}

{
  const oracle = n => {
    if (n === 1) return 1;
    let best = Infinity;
    // Enumerate nondecreasing decimal digits; each complete branch is a distinct factorization.
    const search = (remaining, firstDigit, value, depth) => {
      if (remaining === 1) { if (depth > 0) best = Math.min(best, value); return; }
      if (depth >= 10 || value > 2147483647) return;
      for (let digit = firstDigit; digit <= 9; digit++) {
        if (remaining % digit === 0) search(remaining / digit, digit, value * 10 + digit, depth + 1);
      }
    };
    search(n, 2, 0, 0);
    return best <= 2147483647 ? best : 0;
  };
  const pairs=[1,2,7,10,15,48,100,13,36,1000000000,2147483647,256,720,999,11];
  for(let i=0;i<12;i++)pairs.push(1+rand(100000));
  const rs={
    python:`import sys\nn=int(sys.stdin.read());a=[]\nif n==1:print(1);sys.exit()\nfor d in range(9,1,-1):\n    while n%d==0:a.append(d);n//=d\nv=int(''.join(map(str,reversed(a)))) if a else 0\nprint(v if n==1 and v<=2147483647 else 0)\n`,
    java:`import java.util.*;public class Solution{public static void main(String[]z){Scanner s=new Scanner(System.in);long n=s.nextLong();if(n==1){System.out.println(1);return;}List<Integer>a=new ArrayList<>();for(int d=9;d>=2;d--)while(n%d==0){a.add(d);n/=d;}long v=0;for(int i=a.size()-1;i>=0;i--){v=v*10+a.get(i);if(v>2147483647L)break;}System.out.println(n==1&&v<=2147483647L?v:0);}}`,
    cpp:`#include <bits/stdc++.h>\nusing namespace std;int main(){long long n,v=0;cin>>n;if(n==1){cout<<1<<'\\n';return 0;}vector<int>a;for(int d=9;d>=2;d--)while(n%d==0){a.push_back(d);n/=d;}for(int i=(int)a.size()-1;i>=0;i--){v=v*10+a[i];if(v>2147483647LL)break;}cout<<(n==1&&v<=2147483647LL?v:0)<<'\\n';}`,
    c:`#include <stdio.h>\nint a[40];int main(){long long n,v=0;scanf("%lld",&n);if(n==1){puts("1");return 0;}int k=0;for(int d=9;d>=2;d--)while(n%d==0){a[k++]=d;n/=d;}for(int i=k-1;i>=0;i--){v=v*10+a[i];if(v>2147483647LL)break;}printf("%lld\\n",n==1&&v<=2147483647LL?v:0);}`,
  };
  intermediateLegacyRepairBatch15A.push(buildIntSpec({slug:'minimum-factorization',title:'Minimum Factorization',
    description:'Given a positive integer num, find the smallest positive integer whose decimal digits have product num. Print 0 if no such integer exists or if it exceeds the maximum 32-bit signed integer.',
    inputFormat:'One integer num.',outputFormat:'Print one integer.',constraints:['1 <= num <= 2147483647'],
    primaryTopicId:'greedy',subtopicId:'greedy.local-choices',difficultyScore:5,referenceSolutions:rs,
    extraWrongSolutions:{python:rs.python.replace('range(9,1,-1)','range(2,10)'),java:rs.java.replace('d=9;d>=2;d--','d=2;d<=9;d++'),cpp:rs.cpp.replace('d=9;d>=2;d--','d=2;d<=9;d++'),c:rs.c.replace('d=9;d>=2;d--','d=2;d<=9;d++')},
    pairs,makeCase:n=>({input:`${n}\n`,output:oracle(n)}),explanations:['The smallest digits with product 48 are 6 and 8.','The digits 3 and 5 give 15.'],originFile,
  }));
}

module.exports = { intermediateLegacyRepairBatch15A };
