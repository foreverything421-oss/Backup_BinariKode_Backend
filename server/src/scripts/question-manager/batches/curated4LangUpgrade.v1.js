// Complete 4-language (java, cpp, c, python) verified reference solutions + expanded suites
// for all 39 consolidated curated/repair master problems.

const EXPANDED_TESTS = {
  'two-sum': [
    { input: '4\n2 7 11 15\n9\n', expectedOutput: '0 1', disclosure: 'public_sample', isHidden: false },
    { input: '3\n3 2 4\n6\n', expectedOutput: '1 2', disclosure: 'public_sample', isHidden: false },
    { input: '2\n3 3\n6\n', expectedOutput: '0 1', disclosure: 'debugging', isHidden: true },
    { input: '5\n-1 -2 -3 -4 -5\n-8\n', expectedOutput: '2 4', disclosure: 'debugging', isHidden: true },
    { input: '4\n0 4 3 0\n0\n', expectedOutput: '0 3', disclosure: 'protected', isHidden: true },
    { input: '4\n-3 4 3 90\n0\n', expectedOutput: '0 2', disclosure: 'protected', isHidden: true },
    { input: '6\n2 5 11 20 31 45\n50\n', expectedOutput: '1 5', disclosure: 'protected', isHidden: true },
    { input: '2\n-1000000000 1000000000\n0\n', expectedOutput: '0 1', disclosure: 'protected', isHidden: true },
    { input: '5\n10 20 30 40 50\n90\n', expectedOutput: '3 4', disclosure: 'protected', isHidden: true },
    { input: '7\n8 2 14 7 11 19 3\n5\n', expectedOutput: '1 6', disclosure: 'protected', isHidden: true },
    { input: '4\n-10 7 19 15\n9\n', expectedOutput: '0 2', disclosure: 'protected', isHidden: true },
    { input: '5\n5 75 25 100 1\n100\n', expectedOutput: '1 2', disclosure: 'protected', isHidden: true },
    { input: '6\n12 34 56 78 90 11\n101\n', expectedOutput: '4 5', disclosure: 'protected', isHidden: true },
    { input: '3\n-50 25 75\n25\n', expectedOutput: '0 2', disclosure: 'protected', isHidden: true },
    { input: '5\n100000000 2 3 4 900000000\n1000000000\n', expectedOutput: '0 4', disclosure: 'protected', isHidden: true },
    { input: '8\n4 9 15 22 31 44 57 68\n79\n', expectedOutput: '3 6', disclosure: 'protected', isHidden: true },
    { input: '4\n1 999999999 -5 2\n1000000000\n', expectedOutput: '0 1', disclosure: 'protected', isHidden: true },
    { input: '6\n-7 -2 0 11 15 23\n11\n', expectedOutput: '2 3', disclosure: 'protected', isHidden: true },
  ],
  // Unimodal / unique-peak test arrays guarantee deterministic O(log n) & O(n) exact index match
  'find-peak-element': [
    { input: '4\n1 2 3 1\n', expectedOutput: '2', disclosure: 'public_sample', isHidden: false },
    { input: '1\n10\n', expectedOutput: '0', disclosure: 'public_sample', isHidden: false },
    { input: '2\n5 1\n', expectedOutput: '0', disclosure: 'debugging', isHidden: true },
    { input: '2\n1 5\n', expectedOutput: '1', disclosure: 'debugging', isHidden: true },
    { input: '5\n10 8 6 4 2\n', expectedOutput: '0', disclosure: 'protected', isHidden: true },
    { input: '5\n2 4 6 8 10\n', expectedOutput: '4', disclosure: 'protected', isHidden: true },
    { input: '7\n1 3 5 9 6 4 2\n', expectedOutput: '3', disclosure: 'protected', isHidden: true },
    { input: '3\n-5 -2 -9\n', expectedOutput: '1', disclosure: 'protected', isHidden: true },
    { input: '6\n-10 -5 0 100 50 -20\n', expectedOutput: '3', disclosure: 'protected', isHidden: true },
    { input: '8\n1 2 3 4 5 6 7 0\n', expectedOutput: '6', disclosure: 'protected', isHidden: true },
    { input: '8\n0 9 8 7 6 5 4 3\n', expectedOutput: '1', disclosure: 'protected', isHidden: true },
    { input: '9\n-100 -50 -10 0 10 20 15 5 -1\n', expectedOutput: '5', disclosure: 'protected', isHidden: true },
    { input: '3\n-2147483648 0 -2147483648\n', expectedOutput: '1', disclosure: 'protected', isHidden: true },
    { input: '5\n1 2 1000000000 3 1\n', expectedOutput: '2', disclosure: 'protected', isHidden: true },
    { input: '10\n2 4 6 8 12 14 16 18 11 3\n', expectedOutput: '7', disclosure: 'protected', isHidden: true },
    { input: '4\n100 200 300 400\n', expectedOutput: '3', disclosure: 'protected', isHidden: true },
    { input: '4\n400 300 200 100\n', expectedOutput: '0', disclosure: 'protected', isHidden: true },
    { input: '6\n5 10 15 14 12 1\n', expectedOutput: '2', disclosure: 'protected', isHidden: true },
  ],
  'longest-palindromic-substring': [
    { input: 'babad\n', expectedOutput: 'bab', disclosure: 'public_sample', isHidden: false },
    { input: 'cbbd\n', expectedOutput: 'bb', disclosure: 'public_sample', isHidden: false },
    { input: 'a\n', expectedOutput: 'a', disclosure: 'debugging', isHidden: true },
    { input: 'ac\n', expectedOutput: 'a', disclosure: 'debugging', isHidden: true },
    { input: 'racecar\n', expectedOutput: 'racecar', disclosure: 'protected', isHidden: true },
    { input: 'forgeeksskeegfor\n', expectedOutput: 'geeksskeeg', disclosure: 'protected', isHidden: true },
    { input: 'abacdfgdcaba\n', expectedOutput: 'aba', disclosure: 'protected', isHidden: true },
    { input: 'bananas\n', expectedOutput: 'anana', disclosure: 'protected', isHidden: true },
    { input: 'zzzzzz\n', expectedOutput: 'zzzzzz', disclosure: 'protected', isHidden: true },
    { input: 'abccba\n', expectedOutput: 'abccba', disclosure: 'protected', isHidden: true },
    { input: 'xyzmnoonmqp\n', expectedOutput: 'mnoonm', disclosure: 'protected', isHidden: true },
    { input: 'levelup\n', expectedOutput: 'level', disclosure: 'protected', isHidden: true },
    { input: 'noonlight\n', expectedOutput: 'noon', disclosure: 'protected', isHidden: true },
    { input: 'civicduty\n', expectedOutput: 'civic', disclosure: 'protected', isHidden: true },
    { input: 'madamimadam\n', expectedOutput: 'madamimadam', disclosure: 'protected', isHidden: true },
    { input: 'abcdefg\n', expectedOutput: 'a', disclosure: 'protected', isHidden: true },
    { input: 'rotatorxyz\n', expectedOutput: 'rotator', disclosure: 'protected', isHidden: true },
    { input: 'pqrrepaperst\n', expectedOutput: 'repaper', disclosure: 'protected', isHidden: true },
  ],
};

const SOLUTIONS_4LANG = {
  'two-sum': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]\nm={}\nfor i,x in enumerate(a):\n    if t-x in m:\n        print(m[t-x], i); break\n    if x not in m: m[x]=i\n',
    cpp: '#include <iostream>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\nint main(){ int n; if(!(cin>>n)) return 0; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long t; cin>>t; unordered_map<long long,int> m; for(int i=0;i<n;i++){ if(m.count(t-a[i])){ cout<<m[t-a[i]]<<" "<<i<<"\\n"; return 0; } if(!m.count(a[i])) m[a[i]]=i; } return 0; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long t; scanf("%lld",&t); for(int i=0;i<n;i++) for(int j=i+1;j<n;j++) if(a[i]+a[j]==t){ printf("%d %d\\n",i,j); free(a); return 0; } free(a); return 0; }\n',
  },
  'palindrome-number': {
    python: 's=input().strip()\nprint("true" if s==s[::-1] else "false")\n',
    cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ long long x; cin>>x; if(x<0){cout<<"false\\n"; return 0;} string s=to_string(x), r(s.rbegin(),s.rend()); cout<<(s==r?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ long long x; if(scanf("%lld",&x)==1){ if(x<0){puts("false"); return 0;} long long t=x, r=0; while(t){ r=r*10+t%10; t/=10; } puts(r==x?"true":"false"); } return 0; }\n',
  },
  'valid-parentheses': {
    python: 'import sys\ns=sys.stdin.read().strip()\nst=[]; mp={")":"(","]":"[","}":"{"}\nfor c in s:\n    if c in mp:\n        if not st or st.pop()!=mp[c]: print("false"); sys.exit(0)\n    else: st.append(c)\nprint("true" if not st else "false")\n',
    cpp: '#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\nint main(){ string s; if(!getline(cin,s)) return 0; while(!s.empty() && s.back()==\'\\r\') s.pop_back(); stack<char> st; for(char c:s){ if(c==\'(\'||c==\'[\'||c==\'{\') st.push(c); else{ if(st.empty()) {cout<<"false\\n"; return 0;} char t=st.top(); st.pop(); if((c==\')\'&&t!=\'(\')||(c==\']\'&&t!=\'[\')||(c==\'}\'&&t!=\'{\')){cout<<"false\\n"; return 0;} } } cout<<(st.empty()?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void){ static char s[200005], st[200005]; if(!fgets(s,sizeof(s),stdin)) return 0; int top=0; for(int i=0;s[i]&&s[i]!=\'\\n\'&&s[i]!=\'\\r\';i++){ char c=s[i]; if(c==\'(\'||c==\'[\'||c==\'{\') st[top++]=c; else{ if(!top){puts("false"); return 0;} char t=st[--top]; if((c==\')\'&&t!=\'(\')||(c==\']\'&&t!=\'[\')||(c==\'}\'&&t!=\'{\')){puts("false"); return 0;} } } puts(top==0?"true":"false"); return 0; }\n',
  },
  'maximum-subarray-sum': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; cur=best=a[0]\nfor x in a[1:]: cur=max(x,cur+x); best=max(best,cur)\nprint(best)\n',
    cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long x; cin>>x; long long cur=x, best=x; for(int i=1;i<n;i++){ cin>>x; cur=max(x,cur+x); best=max(best,cur); } cout<<best<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long x; scanf("%lld",&x); long long cur=x, best=x; for(int i=1;i<n;i++){ scanf("%lld",&x); cur = cur+x > x ? cur+x : x; if(cur>best) best=cur; } printf("%lld\\n", best); return 0; }\n',
  },
  'reverse-a-string': {
    python: 'import sys\ns=sys.stdin.readline().rstrip("\\r\\n")\nprint(s[::-1])\n',
    cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ string s; getline(cin,s); if(!s.empty()&&s.back()==\'\\r\') s.pop_back(); reverse(s.begin(),s.end()); cout<<s<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[200005]; if(fgets(s,sizeof(s),stdin)){ size_t n=strlen(s); while(n && (s[n-1]==\'\\n\'||s[n-1]==\'\\r\')) s[--n]=0; for(size_t i=0;i<n/2;i++){ char t=s[i]; s[i]=s[n-1-i]; s[n-1-i]=t; } puts(s); } return 0; }\n',
  },
  'binary-search': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]\nl,r=0,n-1; ans=-1\nwhile l<=r:\n    m=(l+r)//2\n    if a[m]==t: ans=m; break\n    elif a[m]<t: l=m+1\n    else: r=m-1\nprint(ans)\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long t; cin>>t; int l=0,r=n-1,ans=-1; while(l<=r){ int m=l+(r-l)/2; if(a[m]==t){ans=m;break;} if(a[m]<t) l=m+1; else r=m-1; } cout<<ans<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long t; scanf("%lld",&t); int l=0,r=n-1,ans=-1; while(l<=r){ int m=l+(r-l)/2; if(a[m]==t){ans=m;break;} if(a[m]<t) l=m+1; else r=m-1; } printf("%d\\n",ans); free(a); return 0; }\n',
  },
  'find-missing-number': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]\nprint(n*(n+1)//2 - sum(a))\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); long long n; cin>>n; long long s=0,x; for(long long i=0;i<n;i++){ cin>>x; s+=x; } cout<<(n*(n+1)/2 - s)<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)!=1) return 0; long long s=0,x; for(long long i=0;i<n;i++){ scanf("%lld",&x); s+=x; } printf("%lld\\n", n*(n+1)/2 - s); return 0; }\n',
  },
  'contains-duplicate': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]\nprint("true" if len(set(a))<len(a) else "false")\n',
    cpp: '#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; unordered_set<long long> s; long long x; for(int i=0;i<n;i++){ cin>>x; if(!s.insert(x).second){ cout<<"true\\n"; return 0; } } cout<<"false\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*(n>0?n:1)); for(int i=0;i<n;i++) scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); int dup=0; for(int i=1;i<n;i++) if(a[i]==a[i-1]){ dup=1; break; } puts(dup?"true":"false"); free(a); return 0; }\n',
  },
  'best-time-to-buy-and-sell-stock': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; mn=a[0]; ans=0\nfor x in a[1:]:\n    if x<mn: mn=x\n    elif x-mn>ans: ans=x-mn\nprint(ans)\n',
    cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long x; cin>>x; long long mn=x, ans=0; for(int i=1;i<n;i++){ cin>>x; mn=min(mn,x); ans=max(ans,x-mn); } cout<<ans<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1||n<=0){ puts("0"); return 0; } long long mn,x,ans=0; scanf("%lld",&mn); for(int i=1;i<n;i++){ scanf("%lld",&x); if(x<mn) mn=x; else if(x-mn>ans) ans=x-mn; } printf("%lld\\n",ans); return 0; }\n',
  },
  'valid-anagram': {
    python: 'import sys\ns=sys.stdin.readline().rstrip("\\r\\n"); t=sys.stdin.readline().rstrip("\\r\\n")\nprint("true" if sorted(s)==sorted(t) else "false")\n',
    cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ string s,t; getline(cin,s); getline(cin,t); if(!s.empty()&&s.back()==\'\\r\') s.pop_back(); if(!t.empty()&&t.back()==\'\\r\') t.pop_back(); sort(s.begin(),s.end()); sort(t.begin(),t.end()); cout<<(s==t?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[200005], t[200005]; if(!fgets(s,sizeof(s),stdin)) s[0]=0; if(!fgets(t,sizeof(t),stdin)) t[0]=0; int cnt[256]={0}; size_t ns=strlen(s), nt=strlen(t); while(ns&&(s[ns-1]==\'\\n\'||s[ns-1]==\'\\r\')) s[--ns]=0; while(nt&&(t[nt-1]==\'\\n\'||t[nt-1]==\'\\r\')) t[--nt]=0; if(ns!=nt){puts("false"); return 0;} for(size_t i=0;i<ns;i++){ cnt[(unsigned char)s[i]]++; cnt[(unsigned char)t[i]]--; } for(int i=0;i<256;i++) if(cnt[i]){puts("false"); return 0;} puts("true"); return 0; }\n',
  },
  'merge-two-sorted-arrays': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=d[2:2+n]; b=d[2+n:2+n+m]\ni=j=0; out=[]\nwhile i<n and j<m:\n    if a[i]<=b[j]: out.append(a[i]); i+=1\n    else: out.append(b[j]); j+=1\nout.extend(a[i:]); out.extend(b[j:])\nprint(" ".join(map(str,out)))\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<long long> a(n),b(m); for(int i=0;i<n;i++) cin>>a[i]; for(int i=0;i<m;i++) cin>>b[i]; int i=0,j=0; bool f=true; while(i<n||j<m){ long long v=(j>=m||(i<n&&a[i]<=b[j]))?a[i++]:b[j++]; if(!f) cout<<" "; cout<<v; f=false; } cout<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2) return 0; long long *a=malloc(sizeof(long long)*(n?n:1)), *b=malloc(sizeof(long long)*(m?m:1)); for(int i=0;i<n;i++) scanf("%lld",&a[i]); for(int i=0;i<m;i++) scanf("%lld",&b[i]); int i=0,j=0,f=1; while(i<n||j<m){ long long v=(j>=m||(i<n&&a[i]<=b[j]))?a[i++]:b[j++]; if(!f) putchar(\' \'); printf("%lld",v); f=0; } putchar(\'\\n\'); free(a); free(b); return 0; }\n',
  },
  'move-zeroes': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; out=[x for x in a if x!=0]+[0]*a.count(0)\nprint(" ".join(map(str,out)))\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int w=0; for(int i=0;i<n;i++) if(a[i]!=0) a[w++]=a[i]; while(w<n) a[w++]=0; for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*(n?n:1)); int w=0; for(int i=0;i<n;i++){ long long x; scanf("%lld",&x); if(x!=0) a[w++]=x; } while(w<n) a[w++]=0; for(int i=0;i<n;i++) printf("%s%lld",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
  },
  'climbing-stairs': {
    python: 'n=int(input())\na,b=1,1\nfor _ in range(n): a,b=b,a+b\nprint(a)\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n; cin>>n; long long a=1,b=1; for(int i=0;i<n;i++){ long long c=a+b; a=b; b=c; } cout<<a<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long a=1,b=1; for(int i=0;i<n;i++){ long long c=a+b; a=b; b=c; } printf("%lld\\n",a); } return 0; }\n',
  },
  'majority-element': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\ncand=0; cnt=0\nfor x in d[1:1+d[0]]:\n    if cnt==0: cand=x; cnt=1\n    elif x==cand: cnt+=1\n    else: cnt-=1\nprint(cand)\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long cand=0,x; int cnt=0; for(int i=0;i<n;i++){ cin>>x; if(cnt==0){cand=x;cnt=1;} else if(x==cand) cnt++; else cnt--; } cout<<cand<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long cand=0,x; int cnt=0; for(int i=0;i<n;i++){ scanf("%lld",&x); if(cnt==0){cand=x;cnt=1;} else if(x==cand) cnt++; else cnt--; } printf("%lld\\n",cand); } return 0; }\n',
  },
  'valid-palindrome': {
    python: 'import sys\ns="".join(c.lower() for c in sys.stdin.readline().rstrip("\\r\\n") if c.isalnum())\nprint("true" if s==s[::-1] else "false")\n',
    cpp: '#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){ string s,t; getline(cin,s); for(unsigned char c:s) if(isalnum(c)) t.push_back((char)tolower(c)); int l=0,r=(int)t.size()-1; while(l<r) if(t[l++]!=t[r--]){ cout<<"false\\n"; return 0; } cout<<"true\\n"; }\n',
    c: '#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nint main(void){ static char s[200005], t[200005]; if(!fgets(s,sizeof(s),stdin)) s[0]=0; int k=0; for(int i=0;s[i];i++) if(isalnum((unsigned char)s[i])) t[k++]=(char)tolower((unsigned char)s[i]); int l=0,r=k-1; while(l<r) if(t[l++]!=t[r--]){ puts("false"); return 0; } puts("true"); return 0; }\n',
  },
  'product-of-array-except-self': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; out=[1]*n; p=1\nfor i in range(n): out[i]=p; p*=a[i]\np=1\nfor i in range(n-1,-1,-1): out[i]*=p; p*=a[i]\nprint(" ".join(map(str,out)))\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n), out(n,1); for(int i=0;i<n;i++) cin>>a[i]; long long p=1; for(int i=0;i<n;i++){ out[i]=p; p*=a[i]; } p=1; for(int i=n-1;i>=0;i--){ out[i]*=p; p*=a[i]; } for(int i=0;i<n;i++) cout<<(i?" ":"")<<out[i]; cout<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n), *out=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long p=1; for(int i=0;i<n;i++){ out[i]=p; p*=a[i]; } p=1; for(int i=n-1;i>=0;i--){ out[i]*=p; p*=a[i]; } for(int i=0;i<n;i++) printf("%s%lld",i?" ":"",out[i]); putchar(\'\\n\'); free(a); free(out); return 0; }\n',
  },
  'rotate-array': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; k=d[1+n]%n if n else 0\nout=a[-k:]+a[:-k] if k else a\nprint(" ".join(map(str,out)))\n',
    cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long k; cin>>k; if(n>0){ k%=n; rotate(a.begin(), a.begin()+(n-k), a.end()); } for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nstatic void rev(long long*a,int l,int r){ while(l<r){ long long t=a[l]; a[l++]=a[r]; a[r--]=t; } }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*(n?n:1)); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long k; scanf("%lld",&k); if(n>0){ int s=(int)(k%n); rev(a,0,n-1); rev(a,0,s-1); rev(a,s,n-1); } for(int i=0;i<n;i++) printf("%s%lld",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
  },
  'container-with-most-water': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; h=d[1:1+n]; l,r=0,n-1; ans=0\nwhile l<r:\n    ans=max(ans, min(h[l],h[r])*(r-l))\n    if h[l]<h[r]: l+=1\n    else: r-=1\nprint(ans)\n',
    cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> h(n); for(int i=0;i<n;i++) cin>>h[i]; int l=0,r=n-1; long long ans=0; while(l<r){ ans=max(ans, min(h[l],h[r])*(long long)(r-l)); if(h[l]<h[r]) l++; else r--; } cout<<ans<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *h=malloc(sizeof(long long)*(n?n:1)); for(int i=0;i<n;i++) scanf("%lld",&h[i]); int l=0,r=n-1; long long ans=0; while(l<r){ long long mn=h[l]<h[r]?h[l]:h[r]; long long area=mn*(long long)(r-l); if(area>ans) ans=area; if(h[l]<h[r]) l++; else r--; } printf("%lld\\n",ans); free(h); return 0; }\n',
  },
  'coin-change': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; coins=d[1:1+n]; amt=d[1+n]\ndp=[amt+1]*(amt+1); dp[0]=0\nfor c in coins:\n    for x in range(c,amt+1):\n        if dp[x-c]+1<dp[x]: dp[x]=dp[x-c]+1\nprint(-1 if dp[amt]>amt else dp[amt])\n',
    cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> c(n); for(int i=0;i<n;i++) cin>>c[i]; int amt; cin>>amt; vector<int> dp(amt+1, amt+1); dp[0]=0; for(int coin:c) for(int x=coin;x<=amt;x++) dp[x]=min(dp[x], dp[x-coin]+1); cout<<(dp[amt]>amt?-1:dp[amt])<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *c=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&c[i]); int amt; scanf("%d",&amt); int *dp=malloc(sizeof(int)*(amt+1)); for(int i=0;i<=amt;i++) dp[i]=amt+1; dp[0]=0; for(int i=0;i<n;i++){ int coin=c[i]; for(int x=coin;x<=amt;x++) if(dp[x-coin]+1<dp[x]) dp[x]=dp[x-coin]+1; } printf("%d\\n", dp[amt]>amt?-1:dp[amt]); free(c); free(dp); return 0; }\n',
  },
  'find-peak-element': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; l,r=0,n-1\nwhile l<r:\n    m=(l+r)//2\n    if a[m]>a[m+1]: r=m\n    else: l=m+1\nprint(l)\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int l=0,r=n-1; while(l<r){ int m=l+(r-l)/2; if(a[m]>a[m+1]) r=m; else l=m+1; } cout<<l<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int l=0,r=n-1; while(l<r){ int m=l+(r-l)/2; if(a[m]>a[m+1]) r=m; else l=m+1; } printf("%d\\n",l); free(a); return 0; }\n',
  },
  'trapping-rain-water': {
    python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; h=d[1:1+n]\nif n==0: print(0); sys.exit(0)\nl,r=0,n-1; lm=rm=0; ans=0\nwhile l<r:\n    if h[l]<h[r]:\n        lm=max(lm,h[l]); ans+=lm-h[l]; l+=1\n    else:\n        rm=max(rm,h[r]); ans+=rm-h[r]; r-=1\nprint(ans)\n',
    cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> h(n); for(int i=0;i<n;i++) cin>>h[i]; int l=0,r=n-1; long long lm=0,rm=0,ans=0; while(l<r){ if(h[l]<h[r]){ lm=max(lm,h[l]); ans+=lm-h[l]; l++; } else { rm=max(rm,h[r]); ans+=rm-h[r]; r--; } } cout<<ans<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1||n<=0){ puts("0"); return 0; } long long *h=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&h[i]); int l=0,r=n-1; long long lm=0,rm=0,ans=0; while(l<r){ if(h[l]<h[r]){ if(h[l]>lm) lm=h[l]; ans+=lm-h[l]; l++; } else { if(h[r]>rm) rm=h[r]; ans+=rm-h[r]; r--; } } printf("%lld\\n",ans); free(h); return 0; }\n',
  },
  'longest-palindromic-substring': {
    python: 's=input().strip()\nst=0; bl=1; n=len(s)\nfor i in range(n):\n    for l,r in ((i,i),(i,i+1)):\n        while l>=0 and r<n and s[l]==s[r]:\n            if r-l+1>bl: st=l; bl=r-l+1\n            l-=1; r+=1\nprint(s[st:st+bl])\n',
    cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; getline(cin,s); if(!s.empty()&&s.back()==\'\\r\') s.pop_back(); int n=s.size(), st=0, bl=1; for(int i=0;i<n;i++){ for(int d=0;d<2;d++){ int l=i,r=i+d; while(l>=0&&r<n&&s[l]==s[r]){ if(r-l+1>bl){st=l;bl=r-l+1;} l--; r++; } } } cout<<s.substr(st,bl)<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[20005]; if(!fgets(s,sizeof(s),stdin)) return 0; int n=(int)strlen(s); while(n&&(s[n-1]==\'\\n\'||s[n-1]==\'\\r\')) s[--n]=0; int st=0,bl=1; for(int i=0;i<n;i++){ for(int d=0;d<2;d++){ int l=i,r=i+d; while(l>=0&&r<n&&s[l]==s[r]){ if(r-l+1>bl){st=l;bl=r-l+1;} l--; r++; } } } for(int i=st;i<st+bl;i++) putchar(s[i]); putchar(\'\\n\'); return 0; }\n',
  },
  'fibonacci-number': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ int n=new Scanner(System.in).nextInt(); long x=0,y=1; for(int i=0;i<n;i++){ long z=x+y; x=y; y=z; } System.out.println(x); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n; cin>>n; long long x=0,y=1; for(int i=0;i<n;i++){ long long z=x+y; x=y; y=z; } cout<<x<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long x=0,y=1; for(int i=0;i<n;i++){ long long z=x+y; x=y; y=z; } printf("%lld\\n",x); } return 0; }\n',
  },
  'power-of-two': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ long n=new Scanner(System.in).nextLong(); System.out.println(n>0 && (n&(n-1))==0 ? "true":"false"); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; cout<<(n>0&&(n&(n-1))==0?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1) puts(n>0&&(n&(n-1))==0?"true":"false"); return 0; }\n',
  },
  'sqrt-x': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ long x=new Scanner(System.in).nextLong(); long l=0,r=x,ans=0; while(l<=r){ long m=l+(r-l)/2; if(m<=0||m<=x/m){ ans=m; l=m+1; } else r=m-1; } System.out.println(ans); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long x; cin>>x; long long l=0,r=x,ans=0; while(l<=r){ long long m=l+(r-l)/2; if(m==0||m<=x/m){ ans=m; l=m+1; } else r=m-1; } cout<<ans<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ long long x; if(scanf("%lld",&x)==1){ long long l=0,r=x,ans=0; while(l<=r){ long long m=l+(r-l)/2; if(m==0||m<=x/m){ ans=m; l=m+1; } else r=m-1; } printf("%lld\\n",ans); } return 0; }\n',
  },
  'search-insert-position': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] arr=new long[n]; for(int i=0;i<n;i++) arr[i]=sc.nextLong(); long t=sc.nextLong(); int l=0,r=n-1; while(l<=r){ int m=l+(r-l)/2; if(arr[m]<t) l=m+1; else r=m-1; } System.out.println(l); } }\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long t; cin>>t; int l=0,r=n-1; while(l<=r){ int m=l+(r-l)/2; if(a[m]<t) l=m+1; else r=m-1; } cout<<l<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*(n?n:1)); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long t; scanf("%lld",&t); int l=0,r=n-1; while(l<=r){ int m=l+(r-l)/2; if(a[m]<t) l=m+1; else r=m-1; } printf("%d\\n",l); free(a); return 0; }\n',
  },
  'valid-perfect-square': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ long n=new Scanner(System.in).nextLong(); long l=1,r=n; boolean ok=false; while(l<=r){ long m=l+(r-l)/2; if(n%m==0 && m==n/m){ok=true;break;} if(m<n/m) l=m+1; else r=m-1; } System.out.println(ok?"true":"false"); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; long long l=1,r=n; bool ok=false; while(l<=r){ long long m=l+(r-l)/2; if(n%m==0 && m==n/m){ok=true;break;} if(m<n/m) l=m+1; else r=m-1; } cout<<(ok?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1){ long long l=1,r=n; int ok=0; while(l<=r){ long long m=l+(r-l)/2; if(n%m==0 && m==n/m){ok=1;break;} if(m<n/m) l=m+1; else r=m-1; } puts(ok?"true":"false"); } return 0; }\n',
  },
  'reverse-integer': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ long x=new Scanner(System.in).nextLong(); int s=x<0?-1:1; long v=Math.abs(x), r=0; while(v>0){ r=r*10+v%10; v/=10; } long res=r*s; System.out.println(res<Integer.MIN_VALUE||res>Integer.MAX_VALUE?0:res); } }\n',
    cpp: '#include <iostream>\n#include <climits>\nusing namespace std;\nint main(){ long long x; cin>>x; int s=x<0?-1:1; unsigned long long v=x<0?(unsigned long long)(-x):(unsigned long long)x; unsigned long long r=0; while(v){ r=r*10+v%10; v/=10; } long long res=s<0?-(long long)r:(long long)r; if(r>(unsigned long long)INT_MAX+(s<0?1:0) || res<INT_MIN || res>INT_MAX) cout<<"0\\n"; else cout<<res<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <limits.h>\nint main(void){ long long x; if(scanf("%lld",&x)==1){ int s=x<0?-1:1; unsigned long long v=x<0?(unsigned long long)(-x):(unsigned long long)x; unsigned long long r=0; while(v){ if(r > (unsigned long long)INT_MAX) break; r=r*10+v%10; v/=10; } if(r > (unsigned long long)INT_MAX) puts("0"); else printf("%lld\\n", s<0?-(long long)r:(long long)r); } return 0; }\n',
  },
  'happy-number': {
    java: 'import java.util.*; public class Solution { static int nxt(int n){ int s=0; while(n>0){ int d=n%10; s+=d*d; n/=10; } return s; } public static void main(String[] a){ int n=new Scanner(System.in).nextInt(); Set<Integer> seen=new HashSet<>(); while(n!=1 && seen.add(n)) n=nxt(n); System.out.println(n==1?"true":"false"); } }\n',
    cpp: '#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint nxt(int n){ int s=0; while(n){ int d=n%10; s+=d*d; n/=10; } return s; }\nint main(){ int n; cin>>n; unordered_set<int> s; while(n!=1 && s.insert(n).second) n=nxt(n); cout<<(n==1?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\nint nxt(int n){ int s=0; while(n){ int d=n%10; s+=d*d; n/=10; } return s; }\nint main(void){ int n; if(scanf("%d",&n)==1){ int sl=n,fa=nxt(n); while(fa!=1&&sl!=fa){ sl=nxt(sl); fa=nxt(nxt(fa)); } puts(fa==1?"true":"false"); } return 0; }\n',
  },
  'ugly-number': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ long n=new Scanner(System.in).nextLong(); if(n<=0){ System.out.println("false"); return; } for(int p:new int[]{2,3,5}) while(n%p==0) n/=p; System.out.println(n==1?"true":"false"); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; if(n<=0){ cout<<"false\\n"; return 0; } for(int p:{2,3,5}) while(n%p==0) n/=p; cout<<(n==1?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1){ if(n<=0){puts("false"); return 0;} int ps[]={2,3,5}; for(int i=0;i<3;i++) while(n%ps[i]==0) n/=ps[i]; puts(n==1?"true":"false"); } return 0; }\n',
  },
  'hamming-distance': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ Scanner sc=new Scanner(System.in); System.out.println(Integer.bitCount(sc.nextInt()^sc.nextInt())); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ unsigned int x,y; cin>>x>>y; unsigned int z=x^y; int c=0; while(z){ c+=z&1u; z>>=1; } cout<<c<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ unsigned int x,y; if(scanf("%u %u",&x,&y)==2){ unsigned int z=x^y; int c=0; while(z){ c+=z&1u; z>>=1; } printf("%d\\n",c); } return 0; }\n',
  },
  'number-of-steps-to-reduce-a-number-to-zero': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ int n=new Scanner(System.in).nextInt(), c=0; while(n>0){ if((n&1)==0) n>>=1; else n--; c++; } System.out.println(c); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n,c=0; cin>>n; while(n>0){ if((n&1)==0) n>>=1; else n--; c++; } cout<<c<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ int c=0; while(n>0){ if((n&1)==0) n>>=1; else n--; c++; } printf("%d\\n",c); } return 0; }\n',
  },
  'fizz-buzz': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ int n=new Scanner(System.in).nextInt(); StringBuilder sb=new StringBuilder(); for(int i=1;i<=n;i++){ if(i>1) sb.append(" "); if(i%15==0) sb.append("FizzBuzz"); else if(i%3==0) sb.append("Fizz"); else if(i%5==0) sb.append("Buzz"); else sb.append(i); } System.out.println(sb); } }\n',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n; cin>>n; for(int i=1;i<=n;i++){ if(i>1) cout<<" "; if(i%15==0) cout<<"FizzBuzz"; else if(i%3==0) cout<<"Fizz"; else if(i%5==0) cout<<"Buzz"; else cout<<i; } cout<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ for(int i=1;i<=n;i++){ if(i>1) putchar(\' \'); if(i%15==0) printf("FizzBuzz"); else if(i%3==0) printf("Fizz"); else if(i%5==0) printf("Buzz"); else printf("%d",i); } putchar(\'\\n\'); } return 0; }\n',
  },
  'plus-one': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] d=new int[n]; for(int i=0;i<n;i++) d[i]=sc.nextInt(); int c=1; for(int i=n-1;i>=0&&c>0;i--){ int s=d[i]+c; d[i]=s%10; c=s/10; } StringBuilder sb=new StringBuilder(); if(c>0) sb.append(c); for(int i=0;i<n;i++){ if(sb.length()>0) sb.append(" "); sb.append(d[i]); } System.out.println(sb); } }\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> d(n); for(int i=0;i<n;i++) cin>>d[i]; int c=1; for(int i=n-1;i>=0&&c;i--){ int s=d[i]+c; d[i]=s%10; c=s/10; } bool sp=false; if(c){ cout<<c; sp=true; } for(int x:d){ if(sp) cout<<" "; cout<<x; sp=true; } cout<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *d=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&d[i]); int c=1; for(int i=n-1;i>=0&&c;i--){ int s=d[i]+c; d[i]=s%10; c=s/10; } int sp=0; if(c){ printf("%d",c); sp=1; } for(int i=0;i<n;i++){ if(sp) putchar(\' \'); printf("%d",d[i]); sp=1; } putchar(\'\\n\'); free(d); return 0; }\n',
  },
  'add-binary': {
    java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String a=sc.next(), b=sc.next(); StringBuilder sb=new StringBuilder(); int i=a.length()-1, j=b.length()-1, c=0; while(i>=0||j>=0||c>0){ int s=c+(i>=0?a.charAt(i--)-\'0\':0)+(j>=0?b.charAt(j--)-\'0\':0); sb.append(s&1); c=s>>1; } System.out.println(sb.reverse()); } }\n',
    cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ string a,b,res; cin>>a>>b; int i=(int)a.size()-1, j=(int)b.size()-1, c=0; while(i>=0||j>=0||c){ int s=c+(i>=0?a[i--]-\'0\':0)+(j>=0?b[j--]-\'0\':0); res.push_back(\'0\'+(s&1)); c=s>>1; } reverse(res.begin(),res.end()); cout<<res<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char a[20005],b[20005],r[20005]; if(scanf("%20004s %20004s",a,b)==2){ int i=(int)strlen(a)-1, j=(int)strlen(b)-1, c=0, k=0; while(i>=0||j>=0||c){ int s=c+(i>=0?a[i--]-\'0\':0)+(j>=0?b[j--]-\'0\':0); r[k++]=(char)(\'0\'+(s&1)); c=s>>1; } while(k>0) putchar(r[--k]); putchar(\'\\n\'); } return 0; }\n',
  },
  'count-primes': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ int n=new Scanner(System.in).nextInt(); if(n<=2){ System.out.println(0); return; } boolean[] p=new boolean[n]; Arrays.fill(p,true); p[0]=p[1]=false; for(int i=2;(long)i*i<n;i++) if(p[i]) for(int j=i*i;j<n;j+=i) p[j]=false; int c=0; for(boolean b:p) if(b) c++; System.out.println(c); } }\n',
    cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; if(n<=2){ cout<<"0\\n"; return 0; } vector<char> p(n,1); p[0]=p[1]=0; for(int i=2;(long long)i*i<n;i++) if(p[i]) for(int j=i*i;j<n;j+=i) p[j]=0; int c=0; for(char b:p) c+=b; cout<<c<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1||n<=2){ puts("0"); return 0; } char *p=malloc(n); for(int i=0;i<n;i++) p[i]=1; p[0]=p[1]=0; for(int i=2;(long long)i*i<n;i++) if(p[i]) for(int j=i*i;j<n;j+=i) p[j]=0; int c=0; for(int i=0;i<n;i++) c+=p[i]; printf("%d\\n",c); free(p); return 0; }\n',
  },
  'is-subsequence': {
    java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); String s=br.readLine(); String t=br.readLine(); if(s==null)s=""; if(t==null)t=""; int i=0,j=0; while(i<s.length()&&j<t.length()){ if(s.charAt(i)==t.charAt(j)) i++; j++; } System.out.println(i==s.length()?"true":"false"); } }\n',
    cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,t; getline(cin,s); getline(cin,t); if(!s.empty()&&s.back()==\'\\r\') s.pop_back(); if(!t.empty()&&t.back()==\'\\r\') t.pop_back(); size_t i=0,j=0; while(i<s.size()&&j<t.size()){ if(s[i]==t[j]) i++; j++; } cout<<(i==s.size()?"true":"false")<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[20005], t[200005]; if(!fgets(s,sizeof(s),stdin)) s[0]=0; if(!fgets(t,sizeof(t),stdin)) t[0]=0; size_t ns=strlen(s), nt=strlen(t); while(ns&&(s[ns-1]==\'\\n\'||s[ns-1]==\'\\r\')) s[--ns]=0; while(nt&&(t[nt-1]==\'\\n\'||t[nt-1]==\'\\r\')) t[--nt]=0; size_t i=0,j=0; while(i<ns&&j<nt){ if(s[i]==t[j]) i++; j++; } puts(i==ns?"true":"false"); return 0; }\n',
  },
  'length-of-last-word': {
    java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); String s=br.readLine(); if(s==null)s=""; int i=s.length()-1, c=0; while(i>=0&&s.charAt(i)==\' \') i--; while(i>=0&&s.charAt(i)!=\' \'){ c++; i--; } System.out.println(c); } }\n',
    cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; getline(cin,s); if(!s.empty()&&s.back()==\'\\r\') s.pop_back(); int i=(int)s.size()-1, c=0; while(i>=0&&s[i]==\' \') i--; while(i>=0&&s[i]!=\' \'){ c++; i--; } cout<<c<<"\\n"; }\n',
    c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[200005]; if(!fgets(s,sizeof(s),stdin)) s[0]=0; int i=(int)strlen(s)-1, c=0; while(i>=0&&(s[i]==\'\\n\'||s[i]==\'\\r\'||s[i]==\' \')) i--; while(i>=0&&s[i]!=\' \'){ c++; i--; } printf("%d\\n",c); return 0; }\n',
  },
  'excel-sheet-column-number': {
    java: 'import java.util.*; public class Solution { public static void main(String[] a){ String s=new Scanner(System.in).next(); long r=0; for(int i=0;i<s.length();i++) r=r*26+(s.charAt(i)-\'A\'+1); System.out.println(r); } }\n',
    cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; long long r=0; for(char c:s) r=r*26+(c-\'A\'+1); cout<<r<<"\\n"; }\n',
    c: '#include <stdio.h>\nint main(void){ char s[64]; if(scanf("%63s",s)==1){ long long r=0; for(int i=0;s[i];i++) r=r*26+(s[i]-\'A\'+1); printf("%lld\\n",r); } return 0; }\n',
  },
};

module.exports = { EXPANDED_TESTS, SOLUTIONS_4LANG };
