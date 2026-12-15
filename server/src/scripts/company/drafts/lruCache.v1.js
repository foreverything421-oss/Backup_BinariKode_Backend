// Original stdin/stdout adaptation of the well-defined LRU cache operation problem.
// Local draft only. It is not published or imported by this module.
const sourceReference = 'https://leetcode.com/problems/lru-cache/description/';

const solution = {
  python: `import sys
from collections import OrderedDict
parts = sys.stdin.buffer.read().split()
if parts:
    capacity, count = int(parts[0]), int(parts[1])
    cache = OrderedDict()
    out = []
    i = 2
    for _ in range(count):
        operation = parts[i]; i += 1
        key = int(parts[i]); i += 1
        if operation == b'GET':
            if key not in cache:
                out.append('-1')
            else:
                value = cache[key]
                cache.move_to_end(key)
                out.append(str(value))
        else:
            value = int(parts[i]); i += 1
            cache[key] = value
            cache.move_to_end(key)
            if len(cache) > capacity:
                cache.popitem(last=False)
    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))
`,
  java: `import java.io.*;
import java.util.*;
public class Solution {
  static class FastScanner {
    private final InputStream in = System.in;
    private final byte[] buf = new byte[1 << 16];
    private int ptr = 0, len = 0;
    int read() throws IOException { if (ptr >= len) { len = in.read(buf); ptr = 0; if (len < 0) return -1; } return buf[ptr++]; }
    String next() throws IOException { int c; do { c = read(); } while (c <= 32 && c >= 0);
      StringBuilder s = new StringBuilder(); while (c > 32) { s.append((char)c); c = read(); } return s.toString(); }
    int nextInt() throws IOException { return Integer.parseInt(next()); }
  }
  public static void main(String[] args) throws Exception {
    FastScanner in = new FastScanner(); int capacity = in.nextInt(), count = in.nextInt();
    LinkedHashMap<Integer, Integer> cache = new LinkedHashMap<>(16, .75f, true);
    StringBuilder out = new StringBuilder();
    for (int i = 0; i < count; i++) {
      String operation = in.next(); int key = in.nextInt();
      if (operation.equals("GET")) { Integer value = cache.get(key); out.append(value == null ? -1 : value).append('\\n'); }
      else { int value = in.nextInt(); cache.put(key, value);
        if (cache.size() > capacity) cache.remove(cache.keySet().iterator().next()); }
    }
    System.out.print(out);
  }
}
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  ios::sync_with_stdio(false); cin.tie(nullptr);
  int capacity, count; if (!(cin >> capacity >> count)) return 0;
  list<pair<int,int>> recent;
  unordered_map<int, list<pair<int,int>>::iterator> byKey;
  for (int i = 0; i < count; ++i) {
    string op; int key; cin >> op >> key;
    if (op == "GET") {
      auto found = byKey.find(key);
      if (found == byKey.end()) cout << -1 << '\\n';
      else { recent.splice(recent.end(), recent, found->second); cout << found->second->second << '\\n'; }
    } else {
      int value; cin >> value;
      auto found = byKey.find(key);
      if (found != byKey.end()) { found->second->second = value; recent.splice(recent.end(), recent, found->second); }
      else { if ((int)recent.size() == capacity) { byKey.erase(recent.front().first); recent.pop_front(); }
        recent.emplace_back(key, value); byKey[key] = prev(recent.end()); }
    }
  }
}
`,
  c: `#include <stdio.h>
#define MAX_KEY 10000
static int present[MAX_KEY+1], value[MAX_KEY+1], prevKey[MAX_KEY+1], nextKey[MAX_KEY+1];
static int first = -1, last = -1;
static void detach(int key) {
  int p = prevKey[key], n = nextKey[key];
  if (p < 0) first = n; else nextKey[p] = n;
  if (n < 0) last = p; else prevKey[n] = p;
}
static void append(int key) {
  prevKey[key] = last; nextKey[key] = -1;
  if (last < 0) first = key; else nextKey[last] = key;
  last = key;
}
int main(void) {
  int capacity, count, size = 0;
  if (scanf("%d %d", &capacity, &count) != 2) return 0;
  for (int i = 0; i < count; ++i) {
    char op[4]; int key; if (scanf("%3s %d", op, &key) != 2) return 1;
    if (op[0] == 'G') {
      if (!present[key]) puts("-1");
      else { printf("%d\\n", value[key]); detach(key); append(key); }
    } else {
      int val; if (scanf("%d", &val) != 1) return 1;
      if (present[key]) { value[key] = val; detach(key); append(key); }
      else { if (size == capacity) { int old = first; detach(old); present[old] = 0; --size; }
        present[key] = 1; value[key] = val; append(key); ++size; }
    }
  }
  return 0;
}
`,
};

const starterCode = {
  python: `import sys
def main():
    # Read capacity and operations; print one line per GET.
    pass
if __name__ == '__main__': main()
`,
  java: `import java.util.*;
public class Solution {
  public static void main(String[] args) {
    // Read capacity and operations; print one line per GET.
  }
}
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  // Read capacity and operations; print one line per GET.
  return 0;
}
`,
  c: `#include <stdio.h>
int main(void) {
  /* Read capacity and operations; print one line per GET. */
  return 0;
}
`,
};

function bruteOracle(capacity, operations) {
  const leastToMost = [];
  const output = [];
  for (const [op, key, value] of operations) {
    const at = leastToMost.findIndex(row => row[0] === key);
    if (op === 'GET') {
      if (at < 0) output.push('-1');
      else { const [row] = leastToMost.splice(at, 1); leastToMost.push(row); output.push(String(row[1])); }
    } else {
      if (at >= 0) leastToMost.splice(at, 1);
      leastToMost.push([key, value]);
      if (leastToMost.length > capacity) leastToMost.shift();
    }
  }
  return output.join('\n') + (output.length ? '\n' : '');
}
function fastOracle(capacity, operations) {
  const cache = new Map(); const output = [];
  for (const [op, key, value] of operations) {
    if (op === 'GET') {
      if (!cache.has(key)) output.push('-1');
      else { const found = cache.get(key); cache.delete(key); cache.set(key, found); output.push(String(found)); }
    } else {
      cache.delete(key); cache.set(key, value);
      if (cache.size > capacity) cache.delete(cache.keys().next().value);
    }
  }
  return output.join('\n') + (output.length ? '\n' : '');
}
function inputOf(capacity, operations) {
  return `${capacity} ${operations.length}\n` + operations.map(([op, key, value]) =>
    op === 'GET' ? `GET ${key}` : `PUT ${key} ${value}`).join('\n') + '\n';
}
function rng(seed) { let x = seed >>> 0; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); }
const scenarios = [
  [2, [['PUT',1,10],['PUT',2,20],['GET',1],['PUT',3,30],['GET',2],['GET',1],['GET',3]]],
  [1, [['GET',0],['PUT',0,0],['GET',0],['PUT',10000,100000],['GET',0],['GET',10000]]],
  [2, [['PUT',1,1],['PUT',2,2],['PUT',1,9],['PUT',3,3],['GET',2],['GET',1]]],
  [2, [['PUT',1,1],['PUT',2,2],['GET',1],['PUT',3,3],['GET',2],['GET',1]]],
  [3, [['PUT',0,10],['PUT',1,11],['PUT',2,12],['GET',0],['GET',1],['PUT',3,13],['GET',2]]],
  [1, [['GET',0],['GET',10000],['GET',1]]],
  [1, [['PUT',0,0],['GET',0]]],
  [3000, Array.from({length:3000},(_,i)=>['PUT',i,i]).concat([['GET',0],['PUT',3000,1],['GET',1],['GET',0]])],
];
for (let seed = 1; seed <= 32; seed++) {
  const next = rng(seed); const cap = 1 + Math.floor(next()*8); const operations = [];
  for (let i=0; i<100+seed*3; i++) {
    const key = Math.floor(next()*14);
    operations.push(next()<.45 ? ['GET',key] : ['PUT',key,Math.floor(next()*100001)]);
  }
  if (bruteOracle(cap,operations) !== fastOracle(cap,operations)) throw Error(`Oracle disagreement at seed ${seed}`);
  scenarios.push([cap,operations]);
}
for (const [seed,count,capacity] of [[111,20000,97],[222,200000,3000]]) {
  const next = rng(seed), operations=[];
  for (let i=0;i<count;i++) {
    const key=Math.floor(next()*10001);
    operations.push(next()<.22 ? ['GET',key] : ['PUT',key,Math.floor(next()*100001)]);
  }
  scenarios.push([capacity,operations]);
}
const testCases = scenarios.map(([capacity,operations],index)=>({
  input:inputOf(capacity,operations), expectedOutput:fastOracle(capacity,operations),
  disclosure:index<2?'public_sample':'protected', isHidden:index>=2,
}));

const draft = {
  masterQuestionId:'mq_company-lru-cache', title:'Least Recently Used Cache Operations', slug:'company-lru-cache-operations',
  description:'Maintain a cache of integer key-value pairs with a fixed positive capacity. A GET returns the value for a present key, or -1 for a missing key. Both GET and PUT make an existing key the most recently used. PUT inserts or replaces a value; when a new insertion would exceed capacity, remove the least recently used key first. Process the operations in their given order. Design the cache so each operation takes O(1) average time.',
  inputFormat:'The first line contains capacity and q. Each of the next q lines is either GET key or PUT key value.',
  outputFormat:'For each GET operation, print its result on a separate line. PUT produces no output.',
  constraints:['1 <= capacity <= 3000','1 <= q <= 200000','0 <= key <= 10000','0 <= value <= 100000'],
  difficulty:'Medium', tags:['Hash Table','Linked List','Design','Doubly-Linked List'],
  status:'draft', publicationState:'draft', accessClass:'internal', sourceType:'master_curated',
  originReference:'company:draft:lru-cache:v1',
  provenance:{source:'original_binarikode',license:'internal_original',evidenceReference:sourceReference,reviewStatus:'pending'},
  learning:{taxonomyVersion:1,level:'intermediate',stage:'core_learning',primaryTopicId:'linked-lists',
    secondaryTopicIds:['hashing'],subtopicIds:['linked-lists.doubly-linked'],
    objectiveIds:['linked-lists.doubly-linked.apply'],patternIds:['hash-map','doubly-linked-list'],
    prerequisiteIds:['hashing'],difficultyScore:6,estimatedTimeMinutes:40,usage:['additional-practice'],
    pool:'public_practice',reviewStatus:'draft'},
  examples:testCases.slice(0,2).map((row,i)=>({input:row.input,output:row.expectedOutput,
    explanation:i===0?'GET 1 refreshes key 1, so inserting key 3 removes key 2.':'A capacity-one cache removes key 0 when key 10000 is inserted.'})),
  starterCode, referenceSolutions:solution, testCases,
  timeLimitMs:10000,memoryLimitKb:262144,
};
module.exports={draft,solution,starterCode,bruteOracle,fastOracle,scenarios,sourceReference,
  analysis:{time:'O(q) expected total; O(1) expected per operation',space:'O(capacity) for the cache, plus output'},
  reportedCompanies:['Google','Atlassian']};
