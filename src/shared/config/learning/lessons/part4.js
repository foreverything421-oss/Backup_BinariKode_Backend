// Original lessons (Pro / advanced). Examples are executed in Python, Java and C++.
const R = String.raw;
module.exports = [
{ topicId: 'bit-manipulation',
  summary: 'Bit operations work directly on the binary form of integers: and, or, xor, shifts and masks.',
  sections: [
    { heading: 'Operators', body: 'x & 1 tests the lowest bit, x << k multiplies by 2^k, and x ^ x = 0 while x ^ 0 = x. Xor of all items cancels pairs, which finds the single non-repeated number.' },
    { heading: 'Masks', body: 'Use 1 << i to set, clear or test bit i. A bitmask can represent a subset of up to about 20 items.' } ],
  mistakes: ['Using int when 1 << 40 needs long.', 'Operator precedence: write (x & 1) == 1 with brackets.'],
  example: { title: 'Single number by xor and bit count', expect: '4\n3',
    py: R`a = [2, 3, 2, 4, 3]
r = 0
for x in a:
    r ^= x
print(r)
print(bin(7).count("1"))`,
    java: R`public class Main {
    public static void main(String[] args) {
        int[] a = {2, 3, 2, 4, 3};
        int r = 0;
        for (int x : a) r ^= x;
        System.out.println(r);
        System.out.println(Integer.bitCount(7));
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int a[] = {2, 3, 2, 4, 3}, r = 0;
    for (int x : a) r ^= x;
    std::cout << r << "\n" << __builtin_popcount(7) << "\n";
}` } },
{ topicId: 'dynamic-programming',
  summary: 'Dynamic programming solves a problem by storing answers to overlapping smaller problems so each is computed once.',
  sections: [
    { heading: 'State and transition', body: 'Define what dp[i] (or dp[i][j]) means, write how it comes from smaller states, and set the base cases. Fill the table in an order that always has the needed values ready.' },
    { heading: 'Memoization and tabulation', body: 'Memoization caches a recursive solution; tabulation fills a table iteratively. Often only the last few entries are needed, which reduces space.' } ],
  mistakes: ['A state that does not contain enough information.', 'Wrong base cases.', 'Filling the table in the wrong order.'],
  example: { title: 'Minimum coins', expect: '2',
    py: R`coins, amount = [1, 5, 6], 11
INF = 10**9
dp = [0] + [INF] * amount
for v in range(1, amount + 1):
    for c in coins:
        if c <= v:
            dp[v] = min(dp[v], dp[v - c] + 1)
print(dp[amount] if dp[amount] < INF else -1)`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[] coins = {1, 5, 6}; int amount = 11, INF = 1000000000;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, INF); dp[0] = 0;
        for (int v = 1; v <= amount; v++)
            for (int c : coins) if (c <= v) dp[v] = Math.min(dp[v], dp[v - c] + 1);
        System.out.println(dp[amount] < INF ? dp[amount] : -1);
    }
}`,
    cpp: R`#include <iostream>
#include <vector>
#include <algorithm>
int main() {
    int coins[] = {1, 5, 6}, amount = 11, INF = 1000000000;
    std::vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int v = 1; v <= amount; v++)
        for (int c : coins) if (c <= v) dp[v] = std::min(dp[v], dp[v - c] + 1);
    std::cout << (dp[amount] < INF ? dp[amount] : -1) << "\n";
}` } },
{ topicId: 'advanced-trees-tries',
  summary: 'A trie stores strings by shared prefixes, making prefix searches fast. Advanced tree problems also rebuild or encode trees.',
  sections: [
    { heading: 'Trie', body: 'Each node has children by character and a flag marking the end of a word. Insert and search take time proportional to the word length.' },
    { heading: 'Tree reconstruction and paths', body: 'Combine traversal orders to rebuild a tree, and use recursion that returns extra information (such as best path sum) to solve path problems.' } ],
  mistakes: ['Confusing "is a prefix" with "is a stored word".', 'Not marking the end of a word.'],
  example: { title: 'Trie search and prefix', expect: 'true\nfalse\ntrue',
    py: R`class T:
    def __init__(self):
        self.ch, self.end = {}, False

root = T()
def insert(w):
    n = root
    for c in w:
        n = n.ch.setdefault(c, T())
    n.end = True
def find(s):
    n = root
    for c in s:
        if c not in n.ch:
            return None
        n = n.ch[c]
    return n

insert("apple")
n = find("apple")
print(str(bool(n and n.end)).lower())
n = find("app")
print(str(bool(n and n.end)).lower())
print(str(find("app") is not None).lower())`,
    java: R`import java.util.*;
public class Main {
    static class T { Map<Character, T> ch = new HashMap<>(); boolean end; }
    static T root = new T();
    static void insert(String w) { T n = root; for (char c : w.toCharArray()) n = n.ch.computeIfAbsent(c, k -> new T()); n.end = true; }
    static T find(String s) { T n = root; for (char c : s.toCharArray()) { n = n.ch.get(c); if (n == null) return null; } return n; }
    public static void main(String[] args) {
        insert("apple");
        T a = find("apple"), b = find("app");
        System.out.println(a != null && a.end);
        System.out.println(b != null && b.end);
        System.out.println(b != null);
    }
}`,
    cpp: R`#include <iostream>
#include <map>
#include <string>
struct T { std::map<char, T*> ch; bool end = false; };
T* root = new T();
void insert(const std::string& w) { T* n = root; for (char c : w) { if (!n->ch[c]) n->ch[c] = new T(); n = n->ch[c]; } n->end = true; }
T* find(const std::string& s) { T* n = root; for (char c : s) { auto it = n->ch.find(c); if (it == n->ch.end()) return nullptr; n = it->second; } return n; }
int main() {
    insert("apple");
    T* a = find("apple"); T* b = find("app");
    std::cout << std::boolalpha << (a && a->end) << "\n" << (b && b->end) << "\n" << (b != nullptr) << "\n";
}` } },
{ topicId: 'dsu',
  summary: 'Disjoint set union tracks which items belong to the same group, with fast merge and find operations.',
  sections: [
    { heading: 'Find and union', body: 'find(x) returns the representative of x. union(a, b) joins the groups. Path compression flattens trees during find, and union by size keeps them shallow.' },
    { heading: 'Uses', body: 'Connectivity, counting components as edges arrive and Kruskal minimum spanning trees.' } ],
  mistakes: ['Forgetting to find the roots before comparing.', 'Not decreasing the component count only when two roots differ.'],
  example: { title: 'Count components', expect: '2',
    py: R`p = list(range(5))
def find(x):
    while p[x] != x:
        p[x] = p[p[x]]
        x = p[x]
    return x

comps = 5
for a, b in [(0, 1), (1, 2), (3, 4)]:
    ra, rb = find(a), find(b)
    if ra != rb:
        p[ra] = rb
        comps -= 1
print(comps)`,
    java: R`public class Main {
    static int[] p = {0, 1, 2, 3, 4};
    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }
    public static void main(String[] args) {
        int comps = 5;
        int[][] e = {{0, 1}, {1, 2}, {3, 4}};
        for (int[] x : e) { int ra = find(x[0]), rb = find(x[1]); if (ra != rb) { p[ra] = rb; comps--; } }
        System.out.println(comps);
    }
}`,
    cpp: R`#include <iostream>
int p[5] = {0, 1, 2, 3, 4};
int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }
int main() {
    int comps = 5, e[3][2] = {{0, 1}, {1, 2}, {3, 4}};
    for (auto& x : e) { int ra = find(x[0]), rb = find(x[1]); if (ra != rb) { p[ra] = rb; comps--; } }
    std::cout << comps << "\n";
}` } },
{ topicId: 'range-structures',
  summary: 'Segment trees and Fenwick (binary indexed) trees answer range queries while allowing point updates in O(log n).',
  sections: [
    { heading: 'Fenwick tree', body: 'A Fenwick tree stores partial sums. update(i, d) adds d at position i; query(i) returns the prefix sum. Both walk using the lowest set bit of the index.' },
    { heading: 'Segment tree and compression', body: 'A segment tree stores an aggregate for each range and supports many operations, including lazy range updates. Coordinate compression maps large values to small indices.' } ],
  mistakes: ['Using index 0 in a 1-based Fenwick tree.', 'Forgetting to apply deltas when updating.'],
  example: { title: 'Fenwick prefix sums', expect: '9\n15',
    py: R`n = 5
t = [0] * (n + 1)
def update(i, d):
    while i <= n:
        t[i] += d
        i += i & -i
def query(i):
    s = 0
    while i > 0:
        s += t[i]
        i -= i & -i
    return s

for i, v in enumerate([2, 1, 4, 2, 3], 1):
    update(i, v)
print(query(4))
update(2, 3)
print(query(5))`,
    java: R`public class Main {
    static int n = 5; static int[] t = new int[6];
    static void update(int i, int d) { for (; i <= n; i += i & -i) t[i] += d; }
    static int query(int i) { int s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
    public static void main(String[] args) {
        int[] v = {2, 1, 4, 2, 3};
        for (int i = 1; i <= n; i++) update(i, v[i - 1]);
        System.out.println(query(4));
        update(2, 3);
        System.out.println(query(5));
    }
}`,
    cpp: R`#include <iostream>
int n = 5, t[6];
void update(int i, int d) { for (; i <= n; i += i & -i) t[i] += d; }
int query(int i) { int s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
int main() {
    int v[] = {2, 1, 4, 2, 3};
    for (int i = 1; i <= n; i++) update(i, v[i - 1]);
    std::cout << query(4) << "\n";
    update(2, 3);
    std::cout << query(5) << "\n";
}` } },
{ topicId: 'advanced-graphs',
  summary: 'Weighted and directed graph algorithms: shortest paths, topological order and minimum spanning trees.',
  sections: [
    { heading: 'Shortest paths', body: 'Dijkstra uses a min heap and works when all weights are non-negative. Bellman-Ford handles negative weights; Floyd-Warshall gives all-pairs distances for small graphs.' },
    { heading: 'Ordering and spanning trees', body: 'A topological order of a directed acyclic graph lists each node before the nodes it points to. Kruskal and Prim build minimum spanning trees.' } ],
  mistakes: ['Using Dijkstra with negative edges.', 'Not skipping stale heap entries.'],
  example: { title: 'Dijkstra', expect: '0 2 3 6',
    py: R`import heapq
g = {0: [(1, 2), (2, 5)], 1: [(2, 1), (3, 4)], 2: [(3, 3)], 3: []}
d = [10**9] * 4
d[0] = 0
h = [(0, 0)]
while h:
    du, u = heapq.heappop(h)
    if du > d[u]:
        continue
    for v, w in g[u]:
        if du + w < d[v]:
            d[v] = du + w
            heapq.heappush(h, (d[v], v))
print(*d)`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[][][] g = {{{1, 2}, {2, 5}}, {{2, 1}, {3, 4}}, {{3, 3}}, {}};
        int[] d = new int[4];
        Arrays.fill(d, 1000000000); d[0] = 0;
        PriorityQueue<int[]> h = new PriorityQueue<>((x, y) -> x[0] - y[0]);
        h.add(new int[]{0, 0});
        while (!h.isEmpty()) {
            int[] c = h.poll();
            if (c[0] > d[c[1]]) continue;
            for (int[] e : g[c[1]]) if (c[0] + e[1] < d[e[0]]) { d[e[0]] = c[0] + e[1]; h.add(new int[]{d[e[0]], e[0]}); }
        }
        System.out.println(d[0] + " " + d[1] + " " + d[2] + " " + d[3]);
    }
}`,
    cpp: R`#include <iostream>
#include <vector>
#include <queue>
int main() {
    std::vector<std::vector<std::pair<int, int>>> g = {{{1, 2}, {2, 5}}, {{2, 1}, {3, 4}}, {{3, 3}}, {}};
    std::vector<int> d(4, 1000000000); d[0] = 0;
    std::priority_queue<std::pair<int, int>, std::vector<std::pair<int, int>>, std::greater<>> h;
    h.push({0, 0});
    while (!h.empty()) {
        auto [du, u] = h.top(); h.pop();
        if (du > d[u]) continue;
        for (auto [v, w] : g[u]) if (du + w < d[v]) { d[v] = du + w; h.push({d[v], v}); }
    }
    std::cout << d[0] << " " << d[1] << " " << d[2] << " " << d[3] << "\n";
}` } },
{ topicId: 'advanced-greedy',
  summary: 'Harder greedy problems combine sorting, heaps and a proof that the chosen order is safe.',
  sections: [
    { heading: 'Heap greedy', body: 'When the best choice changes as time passes, keep candidates in a heap and always take the best available one, for example scheduling the most profitable job within deadlines.' },
    { heading: 'Proof of choice', body: 'Use an exchange argument: if an optimal answer does not use your choice, swap it in and show the result is no worse.' } ],
  mistakes: ['Choosing a plausible rule without a proof or counterexample search.', 'Sorting by the wrong criterion.'],
  example: { title: 'Minimum meeting rooms', expect: '2',
    py: R`import heapq
m = sorted([(0, 30), (5, 10), (15, 20)])
h = []
for s, e in m:
    if h and h[0] <= s:
        heapq.heappop(h)
    heapq.heappush(h, e)
print(len(h))`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[][] m = {{0, 30}, {5, 10}, {15, 20}};
        Arrays.sort(m, (a, b) -> a[0] - b[0]);
        PriorityQueue<Integer> h = new PriorityQueue<>();
        for (int[] x : m) { if (!h.isEmpty() && h.peek() <= x[0]) h.poll(); h.add(x[1]); }
        System.out.println(h.size());
    }
}`,
    cpp: R`#include <iostream>
#include <vector>
#include <queue>
#include <algorithm>
int main() {
    std::vector<std::pair<int, int>> m = {{0, 30}, {5, 10}, {15, 20}};
    std::sort(m.begin(), m.end());
    std::priority_queue<int, std::vector<int>, std::greater<int>> h;
    for (auto& x : m) { if (!h.empty() && h.top() <= x.first) h.pop(); h.push(x.second); }
    std::cout << h.size() << "\n";
}` } },
{ topicId: 'mixed-patterns',
  summary: 'Real problems combine patterns: choose the right data structure and technique by reading the constraints and the question type.',
  sections: [
    { heading: 'Recognising patterns', body: 'Sorted data with pairs suggests two pointers; "longest or shortest subarray" suggests a window or prefix sums; "can we achieve x" with monotonic answers suggests binary search; counts of items suggest hashing.' },
    { heading: 'Combining them', body: 'Many hard problems layer two ideas, such as hashing with a sliding window or a heap with a graph search. Solve the simpler layer first, then optimise.' } ],
  mistakes: ['Jumping to a pattern before checking constraints.', 'Skipping brute force on small cases to verify the idea.'],
  example: { title: 'Longest substring without repeats (hashing + window)', expect: '3',
    py: R`s = "abcabcbb"
last, left, best = {}, 0, 0
for i, c in enumerate(s):
    if c in last and last[c] >= left:
        left = last[c] + 1
    last[c] = i
    best = max(best, i - left + 1)
print(best)`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        String s = "abcabcbb";
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (last.containsKey(c) && last.get(c) >= left) left = last.get(c) + 1;
            last.put(c, i);
            best = Math.max(best, i - left + 1);
        }
        System.out.println(best);
    }
}`,
    cpp: R`#include <iostream>
#include <string>
#include <unordered_map>
#include <algorithm>
int main() {
    std::string s = "abcabcbb";
    std::unordered_map<char, int> last;
    int left = 0, best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        auto it = last.find(s[i]);
        if (it != last.end() && it->second >= left) left = it->second + 1;
        last[s[i]] = i;
        best = std::max(best, i - left + 1);
    }
    std::cout << best << "\n";
}` } },
];
