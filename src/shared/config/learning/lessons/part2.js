// Original lessons (Newbie / beginner core). Examples are executed in Python, Java and C++.
const R = String.raw;
module.exports = [
{ topicId: 'fundamentals',
  summary: 'Combine types, expressions, functions and conditions into complete small programs with a clear input and output contract.',
  sections: [
    { heading: 'Read the contract first', body: 'Before coding, write down what is read, what is printed and the limits. Most wrong answers come from misreading the format, not from hard logic.' },
    { heading: 'Plan with small functions', body: 'Split the task into steps, name each step with a function and test each on a tiny example by hand.' } ],
  mistakes: ['Starting to code before reading the limits.', 'Not testing the smallest valid input.'],
  example: { title: 'Leap year check', expect: 'true\nfalse',
    py: R`def leap(y):
    return y % 400 == 0 or (y % 4 == 0 and y % 100 != 0)

print(str(leap(2000)).lower())
print(str(leap(1900)).lower())`,
    java: R`public class Main {
    static boolean leap(int y) { return y % 400 == 0 || (y % 4 == 0 && y % 100 != 0); }
    public static void main(String[] args) {
        System.out.println(leap(2000));
        System.out.println(leap(1900));
    }
}`,
    cpp: R`#include <iostream>
bool leap(int y) { return y % 400 == 0 || (y % 4 == 0 && y % 100 != 0); }
int main() {
    std::cout << std::boolalpha << leap(2000) << "\n" << leap(1900) << "\n";
}` } },
{ topicId: 'loops-patterns',
  summary: 'Use iteration and nested iteration to build number and character patterns and to repeat computations over ranges.',
  sections: [
    { heading: 'Counting rows and columns', body: 'Express each printed item as a function of row i and column j. Spaces before symbols create right-aligned shapes.' },
    { heading: 'Number and character patterns', body: 'Number patterns often print i, j or i*j. Character patterns convert a number to a letter by adding it to the letter A.' } ],
  mistakes: ['Wrong inner loop bound.', 'Forgetting the leading spaces.'],
  example: { title: 'Number triangle', expect: '1\n12\n123',
    py: R`for i in range(1, 4):
    print("".join(str(j) for j in range(1, i + 1)))`,
    java: R`public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 3; i++) {
            StringBuilder sb = new StringBuilder();
            for (int j = 1; j <= i; j++) sb.append(j);
            System.out.println(sb);
        }
    }
}`,
    cpp: R`#include <iostream>
int main() {
    for (int i = 1; i <= 3; i++) {
        for (int j = 1; j <= i; j++) std::cout << j;
        std::cout << "\n";
    }
}` } },
{ topicId: 'mathematics',
  summary: 'Core number skills: digits, divisibility, primes, gcd and lcm, factorials, Fibonacci numbers and powers.',
  sections: [
    { heading: 'Divisibility and primes', body: 'A number n is prime if it has no divisor between 2 and sqrt(n). Checking only up to the square root keeps the loop short. The sieve marks multiples of each prime to find all primes up to n fast.' },
    { heading: 'GCD, LCM and overflow', body: 'The Euclid algorithm computes gcd(a, b) by repeating (a, b) = (b, a % b). Then lcm = a / gcd * b. Factorials and powers grow quickly, so use a wide integer type or modulo.' } ],
  mistakes: ['Looping to n instead of sqrt(n).', 'Overflowing int when multiplying.', 'Treating 1 as prime.'],
  example: { title: 'GCD by Euclid', expect: '6\n36',
    py: R`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

g = gcd(12, 18)
print(g)
print(12 // g * 18)`,
    java: R`public class Main {
    static int gcd(int a, int b) { while (b != 0) { int t = a % b; a = b; b = t; } return a; }
    public static void main(String[] args) {
        int g = gcd(12, 18);
        System.out.println(g);
        System.out.println(12 / g * 18);
    }
}`,
    cpp: R`#include <iostream>
int gcd(int a, int b) { while (b) { int t = a % b; a = b; b = t; } return a; }
int main() {
    int g = gcd(12, 18);
    std::cout << g << "\n" << 12 / g * 18 << "\n";
}` } },
{ topicId: 'complexity',
  summary: 'Complexity describes how running time and memory grow with input size n. It helps you choose an algorithm before coding.',
  sections: [
    { heading: 'Counting steps', body: 'A single loop over n items is O(n). A loop inside a loop is O(n^2). Halving the search space each step, as in binary search, is O(log n). Constant work is O(1).' },
    { heading: 'Space and comparison', body: 'Auxiliary space is the extra memory you allocate beyond the input. Compare algorithms by both time and space, and check the problem limits: about 10^8 simple operations fit in a typical time limit.' } ],
  mistakes: ['Ignoring hidden loops in library calls.', 'Forgetting extra memory used by recursion.'],
  example: { title: 'Count steps of a nested loop', expect: '45',
    py: R`n = 10
steps = 0
for i in range(n):
    for j in range(i):
        steps += 1
print(steps)`,
    java: R`public class Main {
    public static void main(String[] args) {
        int n = 10, steps = 0;
        for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) steps++;
        System.out.println(steps);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int n = 10, steps = 0;
    for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) steps++;
    std::cout << steps << "\n";
}` } },
{ topicId: 'arrays',
  summary: 'An array stores items in order with positions starting at 0. Most problems traverse it, count items or rearrange it.',
  sections: [
    { heading: 'Traversal and extremes', body: 'Visit each index once to find the minimum, maximum or a total. Start the maximum with the first element, not with 0, because all values may be negative.' },
    { heading: 'Frequency, reversal, rotation', body: 'Count occurrences with a helper array or map. Reverse in place with two indices moving toward each other. Rotation can be done with three reversals.' } ],
  mistakes: ['Reading index n (out of range).', 'Initialising the maximum to 0.', 'Modifying the array while traversing it.'],
  example: { title: 'Reverse in place', expect: '5 4 3 2 1',
    py: R`a = [1, 2, 3, 4, 5]
i, j = 0, len(a) - 1
while i < j:
    a[i], a[j] = a[j], a[i]
    i += 1
    j -= 1
print(*a)`,
    java: R`public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        for (int i = 0, j = a.length - 1; i < j; i++, j--) { int t = a[i]; a[i] = a[j]; a[j] = t; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }
        System.out.println(sb);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int a[] = {1, 2, 3, 4, 5};
    for (int i = 0, j = 4; i < j; i++, j--) { int t = a[i]; a[i] = a[j]; a[j] = t; }
    for (int i = 0; i < 5; i++) std::cout << a[i] << (i < 4 ? " " : "\n");
}` } },
{ topicId: 'strings',
  summary: 'Strings are sequences of characters. You traverse, compare, reverse and count them just like arrays.',
  sections: [
    { heading: 'Traversal and frequency', body: 'Visit characters by index. For lowercase letters a 26-entry count array gives character frequency quickly.' },
    { heading: 'Palindromes and anagrams', body: 'A palindrome reads the same in both directions: compare characters from both ends. Two strings are anagrams if their frequency counts are equal.' } ],
  mistakes: ['Comparing strings with == in Java.', 'Ignoring case differences.', 'Forgetting that strings may be immutable.'],
  example: { title: 'Palindrome check', expect: 'true\nfalse',
    py: R`def pal(s):
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return False
        i += 1
        j -= 1
    return True

print(str(pal("level")).lower())
print(str(pal("chart")).lower())`,
    java: R`public class Main {
    static boolean pal(String s) {
        for (int i = 0, j = s.length() - 1; i < j; i++, j--) if (s.charAt(i) != s.charAt(j)) return false;
        return true;
    }
    public static void main(String[] args) {
        System.out.println(pal("level"));
        System.out.println(pal("chart"));
    }
}`,
    cpp: R`#include <iostream>
#include <string>
bool pal(const std::string& s) {
    for (int i = 0, j = (int)s.size() - 1; i < j; i++, j--) if (s[i] != s[j]) return false;
    return true;
}
int main() {
    std::cout << std::boolalpha << pal("level") << "\n" << pal("chart") << "\n";
}` } },
{ topicId: 'recursion',
  summary: 'A recursive function solves a problem by calling itself on a smaller version until it reaches a base case.',
  sections: [
    { heading: 'Base case and call stack', body: 'Every recursive function needs a base case that stops the calls. Each call waits on the call stack, so very deep recursion uses a lot of memory.' },
    { heading: 'Thinking recursively', body: 'Define the answer for size n using the answer for a smaller size, for example n! = n * (n-1)!. Trust the smaller call and only handle one step yourself.' } ],
  mistakes: ['Missing or wrong base case.', 'Not shrinking the input.', 'Deep recursion causing stack overflow.'],
  example: { title: 'Factorial', expect: '120',
    py: R`def fact(n):
    return 1 if n <= 1 else n * fact(n - 1)

print(fact(5))`,
    java: R`public class Main {
    static long fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }
    public static void main(String[] args) { System.out.println(fact(5)); }
}`,
    cpp: R`#include <iostream>
long long fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }
int main() { std::cout << fact(5) << "\n"; }` } },
{ topicId: 'hashing',
  summary: 'A hash map or set gives near constant time lookup, insertion and counting. Use it to remove repeated scanning.',
  sections: [
    { heading: 'Maps and sets', body: 'A set answers "have I seen this?". A map stores a value for each key, such as a count. Both usually work in O(1) on average.' },
    { heading: 'Complement lookup', body: 'For pair-sum problems store seen numbers; for each x look up target - x. This turns an O(n^2) search into O(n).' } ],
  mistakes: ['Inserting the current element before the lookup.', 'Using a map where a sorted array is simpler.'],
  example: { title: 'Two sum with a map', expect: '0 1',
    py: R`nums, target = [2, 7, 11, 15], 9
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        print(seen[target - x], i)
        break
    seen[x] = i`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15}; int target = 9;
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            if (seen.containsKey(target - nums[i])) { System.out.println(seen.get(target - nums[i]) + " " + i); break; }
            seen.put(nums[i], i);
        }
    }
}`,
    cpp: R`#include <iostream>
#include <unordered_map>
#include <vector>
int main() {
    std::vector<int> nums = {2, 7, 11, 15}; int target = 9;
    std::unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) { std::cout << it->second << " " << i << "\n"; break; }
        seen[nums[i]] = i;
    }
}` } },
{ topicId: 'sorting',
  summary: 'Sorting puts items in order so later steps become easy. Learn the basic sorts and when to use library sorting.',
  sections: [
    { heading: 'Basic sorts', body: 'Bubble, selection and insertion sort run in O(n^2) and are useful for understanding. Merge sort divides the array, sorts halves and merges them in O(n log n).' },
    { heading: 'Applications and stability', body: 'Sorting enables binary search, duplicate detection and interval problems. A stable sort keeps equal items in their original relative order.' } ],
  mistakes: ['Using an O(n^2) sort for large n.', 'Forgetting that sort changes the original order.'],
  example: { title: 'Insertion sort', expect: '1 2 3 5 8',
    py: R`a = [5, 2, 8, 1, 3]
for i in range(1, len(a)):
    key, j = a[i], i - 1
    while j >= 0 and a[j] > key:
        a[j + 1] = a[j]
        j -= 1
    a[j + 1] = key
print(*a)`,
    java: R`public class Main {
    public static void main(String[] args) {
        int[] a = {5, 2, 8, 1, 3};
        for (int i = 1; i < a.length; i++) {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
            a[j + 1] = key;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }
        System.out.println(sb);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int a[] = {5, 2, 8, 1, 3};
    for (int i = 1; i < 5; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
    for (int i = 0; i < 5; i++) std::cout << a[i] << (i < 4 ? " " : "\n");
}` } },
{ topicId: 'searching',
  summary: 'Linear search checks every item. Binary search halves a sorted range each step and finds answers in O(log n).',
  sections: [
    { heading: 'Binary search', body: 'Keep a range [lo, hi]. Look at the middle; if the target is smaller discard the right half, otherwise the left half. The array must be sorted.' },
    { heading: 'Bounds', body: 'Lower bound finds the first position with value >= target; upper bound finds the first value > target. First and last occurrence use these boundaries.' } ],
  mistakes: ['Infinite loop from wrong mid updates.', 'Overflow in (lo + hi) for huge indices; use lo + (hi - lo) / 2.', 'Using binary search on unsorted data.'],
  example: { title: 'Binary search', expect: '3\n-1',
    py: R`def bs(a, t):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == t:
            return mid
        if a[mid] < t:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

a = [1, 3, 5, 7, 9]
print(bs(a, 7))
print(bs(a, 4))`,
    java: R`public class Main {
    static int bs(int[] a, int t) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == t) return mid;
            if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
    public static void main(String[] args) {
        int[] a = {1, 3, 5, 7, 9};
        System.out.println(bs(a, 7));
        System.out.println(bs(a, 4));
    }
}`,
    cpp: R`#include <iostream>
int bs(const int* a, int n, int t) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
int main() {
    int a[] = {1, 3, 5, 7, 9};
    std::cout << bs(a, 5, 7) << "\n" << bs(a, 5, 4) << "\n";
}` } },
{ topicId: 'two-pointers',
  summary: 'Two indices move through an array to solve problems in one pass instead of nested loops.',
  sections: [
    { heading: 'Opposite direction', body: 'On a sorted array put one pointer at each end. If the pair sum is too small move the left pointer right; if too large move the right pointer left.' },
    { heading: 'Same direction', body: 'A fast pointer scans while a slow pointer marks where to write. This removes duplicates or moves zeros in place.' } ],
  mistakes: ['Applying opposite pointers to unsorted data.', 'Moving both pointers when only one should move.'],
  example: { title: 'Pair with target sum in a sorted array', expect: '0 4',
    py: R`a, t = [1, 2, 4, 6, 9], 10
i, j = 0, len(a) - 1
while i < j:
    s = a[i] + a[j]
    if s == t:
        print(i, j)
        break
    if s < t:
        i += 1
    else:
        j -= 1`,
    java: R`public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 4, 6, 9}; int t = 10;
        int i = 0, j = a.length - 1;
        while (i < j) {
            int s = a[i] + a[j];
            if (s == t) { System.out.println(i + " " + j); break; }
            if (s < t) i++; else j--;
        }
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int a[] = {1, 2, 4, 6, 9}, t = 10;
    int i = 0, j = 4;
    while (i < j) {
        int s = a[i] + a[j];
        if (s == t) { std::cout << i << " " << j << "\n"; break; }
        if (s < t) i++; else j--;
    }
}` } },
];
