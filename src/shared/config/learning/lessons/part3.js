// Original lessons (Intermediate). Examples are executed in Python, Java and C++.
const R = String.raw;
module.exports = [
{ topicId: 'prefix-sums',
  summary: 'A prefix array stores running totals so any range sum is answered in O(1) after O(n) preparation.',
  sections: [
    { heading: 'Building and querying', body: 'Let p[i] be the sum of the first i items (p[0] = 0). The sum of items l..r (0-based, inclusive) is p[r+1] - p[l].' },
    { heading: 'Variations', body: 'Prefix products, cumulative frequencies and prefix sums stored in a hash map solve many subarray-sum problems.' } ],
  mistakes: ['Off-by-one between 0-based items and 1-based prefix.', 'Forgetting p[0] = 0.'],
  example: { title: 'Range sum', expect: '11',
    py: R`a = [3, 1, 4, 1, 5, 9]
p = [0]
for x in a:
    p.append(p[-1] + x)
l, r = 1, 4
print(p[r + 1] - p[l])`,
    java: R`public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5, 9};
        int[] p = new int[a.length + 1];
        for (int i = 0; i < a.length; i++) p[i + 1] = p[i] + a[i];
        int l = 1, r = 4;
        System.out.println(p[r + 1] - p[l]);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int a[] = {3, 1, 4, 1, 5, 9}, p[7] = {0};
    for (int i = 0; i < 6; i++) p[i + 1] = p[i] + a[i];
    int l = 1, r = 4;
    std::cout << p[r + 1] - p[l] << "\n";
}` } },
{ topicId: 'backtracking',
  summary: 'Backtracking builds a solution step by step, explores each choice, and undoes it to try the next.',
  sections: [
    { heading: 'Choose, explore, undo', body: 'Add a choice to the current state, recurse, then remove it. This explores a decision tree of subsets, permutations or combinations.' },
    { heading: 'Pruning', body: 'Stop early when a constraint is already broken. Pruning keeps the search small enough to finish.' } ],
  mistakes: ['Forgetting to undo the choice.', 'Storing a reference to the changing list instead of a copy.'],
  example: { title: 'All subsets of [1,2,3]', expect: '[]\n[1]\n[1, 2]\n[1, 2, 3]\n[1, 3]\n[2]\n[2, 3]\n[3]',
    py: R`def go(i, cur, a):
    print(cur)
    for k in range(i, len(a)):
        cur.append(a[k])
        go(k + 1, cur, a)
        cur.pop()

go(0, [], [1, 2, 3])`,
    java: R`import java.util.*;
public class Main {
    static void go(int i, List<Integer> cur, int[] a) {
        System.out.println(cur);
        for (int k = i; k < a.length; k++) { cur.add(a[k]); go(k + 1, cur, a); cur.remove(cur.size() - 1); }
    }
    public static void main(String[] args) { go(0, new ArrayList<>(), new int[]{1, 2, 3}); }
}`,
    cpp: R`#include <iostream>
#include <vector>
void go(int i, std::vector<int>& cur, const std::vector<int>& a) {
    std::cout << "[";
    for (size_t k = 0; k < cur.size(); k++) std::cout << (k ? ", " : "") << cur[k];
    std::cout << "]\n";
    for (int k = i; k < (int)a.size(); k++) { cur.push_back(a[k]); go(k + 1, cur, a); cur.pop_back(); }
}
int main() { std::vector<int> cur, a = {1, 2, 3}; go(0, cur, a); }` } },
{ topicId: 'greedy',
  summary: 'A greedy algorithm repeatedly takes the locally best choice. It works only when that choice can be proven safe.',
  sections: [
    { heading: 'Sort then choose', body: 'Many greedy problems sort items first (by end time, ratio or size) and then pick items that still fit.' },
    { heading: 'Why it is correct', body: 'Argue that an optimal solution can be changed to include your greedy choice without getting worse. If you cannot argue this, try dynamic programming.' } ],
  mistakes: ['Sorting by the wrong key.', 'Using greedy where a counterexample exists (for example coin systems).'],
  example: { title: 'Maximum non-overlapping intervals', expect: '3',
    py: R`iv = [(1, 3), (2, 4), (3, 5), (0, 7), (5, 9)]
iv.sort(key=lambda x: x[1])
end, count = -1, 0
for s, e in iv:
    if s >= end:
        count += 1
        end = e
print(count)`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[][] iv = {{1, 3}, {2, 4}, {3, 5}, {0, 7}, {5, 9}};
        Arrays.sort(iv, (x, y) -> Integer.compare(x[1], y[1]));
        int end = -1, count = 0;
        for (int[] p : iv) if (p[0] >= end) { count++; end = p[1]; }
        System.out.println(count);
    }
}`,
    cpp: R`#include <iostream>
#include <vector>
#include <algorithm>
int main() {
    std::vector<std::pair<int, int>> iv = {{1, 3}, {2, 4}, {3, 5}, {0, 7}, {5, 9}};
    std::sort(iv.begin(), iv.end(), [](auto& x, auto& y) { return x.second < y.second; });
    int end = -1, count = 0;
    for (auto& p : iv) if (p.first >= end) { count++; end = p.second; }
    std::cout << count << "\n";
}` } },
{ topicId: 'sliding-window',
  summary: 'A window is a contiguous part of an array. Slide it by adding the new item and removing the old one instead of recomputing.',
  sections: [
    { heading: 'Fixed window', body: 'Keep the sum of k items. For each step add the entering item and subtract the leaving one to get O(n).' },
    { heading: 'Variable window', body: 'Grow the right end; while the window breaks a rule shrink the left end. Track counts in a map when the rule involves frequencies.' } ],
  mistakes: ['Not removing the leaving element.', 'Shrinking with an if instead of a while.'],
  example: { title: 'Maximum sum of 3 consecutive items', expect: '14',
    py: R`a, k = [2, 1, 5, 1, 3, 2, 8, 4], 3
w = sum(a[:k])
best = w
for i in range(k, len(a)):
    w += a[i] - a[i - k]
    best = max(best, w)
print(best)`,
    java: R`public class Main {
    public static void main(String[] args) {
        int[] a = {2, 1, 5, 1, 3, 2, 8, 4}; int k = 3;
        int w = 0;
        for (int i = 0; i < k; i++) w += a[i];
        int best = w;
        for (int i = k; i < a.length; i++) { w += a[i] - a[i - k]; best = Math.max(best, w); }
        System.out.println(best);
    }
}`,
    cpp: R`#include <iostream>
#include <algorithm>
int main() {
    int a[] = {2, 1, 5, 1, 3, 2, 8, 4}, k = 3, w = 0;
    for (int i = 0; i < k; i++) w += a[i];
    int best = w;
    for (int i = k; i < 8; i++) { w += a[i] - a[i - k]; best = std::max(best, w); }
    std::cout << best << "\n";
}` } },
{ topicId: 'advanced-binary-search',
  summary: 'Binary search also works on answers: if "can we do it with value x?" is monotonic, search for the smallest x that works.',
  sections: [
    { heading: 'Search on the answer', body: 'Pick a range for the answer, write a feasibility check, and binary search the boundary where false turns to true.' },
    { heading: 'Rotated and matrix data', body: 'A rotated sorted array still has one sorted half at every step. A row-wise and column-wise sorted matrix can be searched from a corner.' } ],
  mistakes: ['A non-monotonic check.', 'Wrong search range.'],
  example: { title: 'Smallest integer square root ceiling', expect: '5',
    py: R`n = 21
lo, hi = 1, n
while lo < hi:
    mid = (lo + hi) // 2
    if mid * mid >= n:
        hi = mid
    else:
        lo = mid + 1
print(lo)`,
    java: R`public class Main {
    public static void main(String[] args) {
        long n = 21, lo = 1, hi = n;
        while (lo < hi) {
            long mid = (lo + hi) / 2;
            if (mid * mid >= n) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    long long n = 21, lo = 1, hi = n;
    while (lo < hi) {
        long long mid = (lo + hi) / 2;
        if (mid * mid >= n) hi = mid; else lo = mid + 1;
    }
    std::cout << lo << "\n";
}` } },
{ topicId: 'linked-lists',
  summary: 'A linked list stores nodes that point to the next node. You reach items by following pointers, not indices.',
  sections: [
    { heading: 'Nodes and links', body: 'Insert or delete by changing next pointers. Use a dummy head node so the first node needs no special case.' },
    { heading: 'Reversal and cycles', body: 'Reverse by flipping each next pointer while remembering the following node. Detect cycles with a slow and a fast pointer: if they meet, there is a cycle.' } ],
  mistakes: ['Losing the rest of the list by overwriting next.', 'Null pointer errors at the end.'],
  example: { title: 'Reverse a list', expect: '3 2 1',
    py: R`class Node:
    def __init__(self, v, nxt=None):
        self.v, self.next = v, nxt

head = Node(1, Node(2, Node(3)))
prev = None
while head:
    nxt = head.next
    head.next = prev
    prev, head = head, nxt
out = []
while prev:
    out.append(prev.v)
    prev = prev.next
print(*out)`,
    java: R`public class Main {
    static class Node { int v; Node next; Node(int v, Node n) { this.v = v; next = n; } }
    public static void main(String[] args) {
        Node head = new Node(1, new Node(2, new Node(3, null)));
        Node prev = null;
        while (head != null) { Node nxt = head.next; head.next = prev; prev = head; head = nxt; }
        StringBuilder sb = new StringBuilder();
        for (Node c = prev; c != null; c = c.next) { if (sb.length() > 0) sb.append(' '); sb.append(c.v); }
        System.out.println(sb);
    }
}`,
    cpp: R`#include <iostream>
struct Node { int v; Node* next; };
int main() {
    Node c{3, nullptr}, b{2, &c}, a{1, &b};
    Node* head = &a; Node* prev = nullptr;
    while (head) { Node* nxt = head->next; head->next = prev; prev = head; head = nxt; }
    for (Node* p = prev; p; p = p->next) std::cout << p->v << (p->next ? " " : "\n");
}` } },
{ topicId: 'stack-queue',
  summary: 'A stack is last-in first-out; a queue is first-in first-out. A monotonic stack finds the next greater element quickly.',
  sections: [
    { heading: 'Stack and queue', body: 'Stacks match brackets and undo operations. Queues process items in arrival order, as in breadth-first search.' },
    { heading: 'Monotonic stack', body: 'Keep a stack of indices whose values are decreasing. When a bigger value arrives, pop everything it beats and record it as their next greater element.' } ],
  mistakes: ['Popping from an empty stack.', 'Storing values when indices are needed.'],
  example: { title: 'Next greater element', expect: '5 7 7 -1',
    py: R`a = [3, 5, 2, 7]
res = [-1] * len(a)
st = []
for i, x in enumerate(a):
    while st and a[st[-1]] < x:
        res[st.pop()] = x
    st.append(i)
print(*res)`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 5, 2, 7};
        int[] res = new int[a.length];
        Arrays.fill(res, -1);
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!st.isEmpty() && a[st.peek()] < a[i]) res[st.pop()] = a[i];
            st.push(i);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < res.length; i++) { if (i > 0) sb.append(' '); sb.append(res[i]); }
        System.out.println(sb);
    }
}`,
    cpp: R`#include <iostream>
#include <vector>
#include <stack>
int main() {
    std::vector<int> a = {3, 5, 2, 7}, res(4, -1);
    std::stack<int> st;
    for (int i = 0; i < 4; i++) {
        while (!st.empty() && a[st.top()] < a[i]) { res[st.top()] = a[i]; st.pop(); }
        st.push(i);
    }
    for (int i = 0; i < 4; i++) std::cout << res[i] << (i < 3 ? " " : "\n");
}` } },
{ topicId: 'trees-bst',
  summary: 'A tree has a root and child nodes. A binary search tree keeps smaller values on the left and larger on the right.',
  sections: [
    { heading: 'Traversals', body: 'Depth-first traversals (preorder, inorder, postorder) use recursion. Breadth-first traversal uses a queue and visits level by level. Inorder on a BST visits values in sorted order.' },
    { heading: 'Height and BST operations', body: 'Height is 1 + max(height of children). Search, insert and delete in a BST follow one path from the root, costing the tree height.' } ],
  mistakes: ['Forgetting the null base case.', 'Assuming a BST is balanced.'],
  example: { title: 'Inorder traversal and height', expect: '1 2 3 4 5\n3',
    py: R`class N:
    def __init__(self, v, l=None, r=None):
        self.v, self.l, self.r = v, l, r

root = N(4, N(2, N(1), N(3)), N(5))
out = []
def inorder(n):
    if n:
        inorder(n.l)
        out.append(n.v)
        inorder(n.r)
def height(n):
    return 0 if not n else 1 + max(height(n.l), height(n.r))
inorder(root)
print(*out)
print(height(root))`,
    java: R`import java.util.*;
public class Main {
    static class N { int v; N l, r; N(int v, N l, N r) { this.v = v; this.l = l; this.r = r; } }
    static List<Integer> out = new ArrayList<>();
    static void inorder(N n) { if (n != null) { inorder(n.l); out.add(n.v); inorder(n.r); } }
    static int height(N n) { return n == null ? 0 : 1 + Math.max(height(n.l), height(n.r)); }
    public static void main(String[] args) {
        N root = new N(4, new N(2, new N(1, null, null), new N(3, null, null)), new N(5, null, null));
        inorder(root);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < out.size(); i++) { if (i > 0) sb.append(' '); sb.append(out.get(i)); }
        System.out.println(sb);
        System.out.println(height(root));
    }
}`,
    cpp: R`#include <iostream>
#include <vector>
#include <algorithm>
struct N { int v; N *l, *r; };
std::vector<int> out;
void inorder(N* n) { if (n) { inorder(n->l); out.push_back(n->v); inorder(n->r); } }
int height(N* n) { return n ? 1 + std::max(height(n->l), height(n->r)) : 0; }
int main() {
    N n1{1, nullptr, nullptr}, n3{3, nullptr, nullptr}, n5{5, nullptr, nullptr};
    N n2{2, &n1, &n3}, root{4, &n2, &n5};
    inorder(&root);
    for (size_t i = 0; i < out.size(); i++) std::cout << out[i] << (i + 1 < out.size() ? " " : "\n");
    std::cout << height(&root) << "\n";
}` } },
{ topicId: 'graphs',
  summary: 'A graph has nodes connected by edges. Store it as an adjacency list and explore it with breadth-first or depth-first search.',
  sections: [
    { heading: 'Representation and traversal', body: 'An adjacency list maps each node to its neighbours. BFS uses a queue and finds shortest paths in unweighted graphs; DFS uses recursion or a stack to explore deeply.' },
    { heading: 'Components and cycles', body: 'Count connected components by starting a new search from each unvisited node. Track visited nodes to avoid infinite loops.' } ],
  mistakes: ['Not marking nodes visited when they are enqueued.', 'Treating a directed graph as undirected.'],
  example: { title: 'BFS shortest distance', expect: '0 1 1 2',
    py: R`from collections import deque
adj = {0: [1, 2], 1: [0, 3], 2: [0], 3: [1]}
dist = {0: 0}
q = deque([0])
while q:
    u = q.popleft()
    for v in adj[u]:
        if v not in dist:
            dist[v] = dist[u] + 1
            q.append(v)
print(*[dist[i] for i in range(4)])`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[][] adj = {{1, 2}, {0, 3}, {0}, {1}};
        int[] dist = new int[4];
        Arrays.fill(dist, -1);
        dist[0] = 0;
        Deque<Integer> q = new ArrayDeque<>();
        q.add(0);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; q.add(v); }
        }
        System.out.println(dist[0] + " " + dist[1] + " " + dist[2] + " " + dist[3]);
    }
}`,
    cpp: R`#include <iostream>
#include <vector>
#include <queue>
int main() {
    std::vector<std::vector<int>> adj = {{1, 2}, {0, 3}, {0}, {1}};
    std::vector<int> dist(4, -1);
    dist[0] = 0;
    std::queue<int> q; q.push(0);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; q.push(v); }
    }
    std::cout << dist[0] << " " << dist[1] << " " << dist[2] << " " << dist[3] << "\n";
}` } },
{ topicId: 'heaps',
  summary: 'A heap gives the smallest (min heap) or largest (max heap) item in O(log n). It powers priority queues and top-k problems.',
  sections: [
    { heading: 'Priority queue', body: 'Push items with a priority and always pop the best one. Use it for scheduling, merging sorted lists and finding the k-th largest.' },
    { heading: 'Top k', body: 'Keep a min heap of size k of the largest items seen; the heap top is the k-th largest.' } ],
  mistakes: ['Using a max heap when a min heap of size k is cheaper.', 'Forgetting that some libraries provide only max heaps by default.'],
  example: { title: '3rd largest with a min heap', expect: '4',
    py: R`import heapq
a, k = [3, 2, 1, 5, 6, 4], 3
h = []
for x in a:
    heapq.heappush(h, x)
    if len(h) > k:
        heapq.heappop(h)
print(h[0])`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 2, 1, 5, 6, 4}; int k = 3;
        PriorityQueue<Integer> h = new PriorityQueue<>();
        for (int x : a) { h.add(x); if (h.size() > k) h.poll(); }
        System.out.println(h.peek());
    }
}`,
    cpp: R`#include <iostream>
#include <queue>
#include <vector>
int main() {
    int a[] = {3, 2, 1, 5, 6, 4}, k = 3;
    std::priority_queue<int, std::vector<int>, std::greater<int>> h;
    for (int x : a) { h.push(x); if ((int)h.size() > k) h.pop(); }
    std::cout << h.top() << "\n";
}` } },
];
