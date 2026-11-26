/**
 * Curated high-yield college coding problems
 * Structured strictly in standard Competitive Programming (stdin/stdout) format
 * Each question includes a working Java reference solution for sandbox pre-flight verification
 */

const CURATED_QUESTIONS = [
  {
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    tags: ['array', 'hash table', 'fundamentals'],
    isFacultyQuestion: false,
    description: `Given an array of integers and an integer target, find two numbers such that they add up to the specific target.

Print the 0-based indices of the two numbers separated by a space. You may assume that each input has exactly one solution, and you may not use the same element twice.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].
Line 3: An integer target.`,
    outputFormat: `Print the two 0-based indices separated by a space (in ascending order or order found).`,
    constraints: [
      '2 <= n <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Exactly one valid answer exists.'
    ],
    examples: [
      {
        input: '4\n2 7 11 15\n9\n',
        output: '0 1',
        explanation: 'nums[0] + nums[1] = 2 + 7 = 9, so output is 0 1.'
      },
      {
        input: '3\n3 2 4\n6\n',
        output: '1 2',
        explanation: 'nums[1] + nums[2] = 2 + 4 = 6, so output is 1 2.'
      }
    ],
    testCases: [
      {
        input: '4\n2 7 11 15\n9\n',
        expectedOutput: '0 1',
        isHidden: false
      },
      {
        input: '3\n3 2 4\n6\n',
        expectedOutput: '1 2',
        isHidden: false
      },
      {
        input: '2\n3 3\n6\n',
        expectedOutput: '0 1',
        isHidden: true
      },
      {
        input: '5\n1 5 8 10 14\n18\n',
        expectedOutput: '2 3',
        isHidden: true
      },
      {
        input: '6\n-3 4 3 90 -10 20\n0\n',
        expectedOutput: '0 2',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();
        
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                System.out.println(map.get(complement) + " " + i);
                return;
            }
            map.put(nums[i], i);
        }
        sc.close();
    }
}`
  },

  {
    title: 'Palindrome Number',
    slug: 'palindrome-number',
    difficulty: 'Easy',
    tags: ['math', 'fundamentals'],
    isFacultyQuestion: false,
    description: `Given an integer x, print "true" if x is a palindrome integer, or "false" otherwise.

An integer is a palindrome when it reads the same backward as forward. For example, 121 is a palindrome while 123 is not.`,
    inputFormat: `Line 1: A single integer x.`,
    outputFormat: `Print "true" if x is a palindrome, otherwise print "false".`,
    constraints: [
      '-2^31 <= x <= 2^31 - 1'
    ],
    examples: [
      {
        input: '121\n',
        output: 'true',
        explanation: '121 reads as 121 from left to right and from right to left.'
      },
      {
        input: '-121\n',
        output: 'false',
        explanation: 'From left to right, it reads -121. From right to left it becomes 121-. Therefore it is not a palindrome.'
      }
    ],
    testCases: [
      {
        input: '121\n',
        expectedOutput: 'true',
        isHidden: false
      },
      {
        input: '-121\n',
        expectedOutput: 'false',
        isHidden: false
      },
      {
        input: '10\n',
        expectedOutput: 'false',
        isHidden: true
      },
      {
        input: '0\n',
        expectedOutput: 'true',
        isHidden: true
      },
      {
        input: '12321\n',
        expectedOutput: 'true',
        isHidden: true
      },
      {
        input: '1000000001\n',
        expectedOutput: 'true',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextLong()) return;
        long x = sc.nextLong();
        if (x < 0) {
            System.out.println("false");
            return;
        }
        long original = x;
        long reversed = 0;
        while (x > 0) {
            reversed = reversed * 10 + (x % 10);
            x /= 10;
        }
        System.out.println(original == reversed ? "true" : "false");
        sc.close();
    }
}`
  },

  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'Easy',
    tags: ['stack', 'string', 'fundamentals'],
    isFacultyQuestion: false,
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    inputFormat: `Line 1: A string s containing bracket characters.`,
    outputFormat: `Print "true" if the bracket sequence is valid, otherwise print "false".`,
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only: ()[]{}'
    ],
    examples: [
      {
        input: '()\n',
        output: 'true',
        explanation: 'Simple valid parentheses pair.'
      },
      {
        input: '()[]{}\n',
        output: 'true',
        explanation: 'All open brackets are closed in order.'
      },
      {
        input: '(]\n',
        output: 'false',
        explanation: 'Brackets do not match types.'
      }
    ],
    testCases: [
      {
        input: '()\n',
        expectedOutput: 'true',
        isHidden: false
      },
      {
        input: '()[]{}\n',
        expectedOutput: 'true',
        isHidden: false
      },
      {
        input: '(]\n',
        expectedOutput: 'false',
        isHidden: true
      },
      {
        input: '([)]\n',
        expectedOutput: 'false',
        isHidden: true
      },
      {
        input: '{[]}\n',
        expectedOutput: 'true',
        isHidden: true
      },
      {
        input: '(\n',
        expectedOutput: 'false',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) {
            System.out.println("true");
            return;
        }
        String s = sc.next().trim();
        Stack<Character> stack = new Stack<>();
        boolean valid = true;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) {
                    valid = false;
                    break;
                }
                char top = stack.pop();
                if ((c == ')' && top != '(') ||
                    (c == '}' && top != '{') ||
                    (c == ']' && top != '[')) {
                    valid = false;
                    break;
                }
            }
        }
        if (!stack.isEmpty()) valid = false;
        System.out.println(valid ? "true" : "false");
        sc.close();
    }
}`
  },

  {
    title: 'Maximum Subarray Sum',
    slug: 'maximum-subarray-sum',
    difficulty: 'Medium',
    tags: ['array', 'dynamic programming', 'kadane'],
    isFacultyQuestion: false,
    description: `Given an integer array nums, find the subarray with the largest sum, and print its sum.

A subarray is a contiguous non-empty sequence of elements within an array.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].`,
    outputFormat: `Print a single integer representing the maximum subarray sum.`,
    constraints: [
      '1 <= n <= 10^5',
      '-10^4 <= nums[i] <= 10^4'
    ],
    examples: [
      {
        input: '9\n-2 1 -3 4 -1 2 1 -5 4\n',
        output: '6',
        explanation: 'The subarray [4,-1,2,1] has the largest sum 6.'
      },
      {
        input: '1\n1\n',
        output: '1',
        explanation: 'Single element array.'
      }
    ],
    testCases: [
      {
        input: '9\n-2 1 -3 4 -1 2 1 -5 4\n',
        expectedOutput: '6',
        isHidden: false
      },
      {
        input: '1\n1\n',
        expectedOutput: '1',
        isHidden: false
      },
      {
        input: '5\n5 4 -1 7 8\n',
        expectedOutput: '23',
        isHidden: true
      },
      {
        input: '4\n-3 -2 -1 -4\n',
        expectedOutput: '-1',
        isHidden: true
      },
      {
        input: '6\n-1 2 3 -2 5 -3\n',
        expectedOutput: '8',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long maxSoFar = Long.MIN_VALUE;
        long currentMax = 0;
        for (int i = 0; i < n; i++) {
            long val = sc.nextLong();
            currentMax += val;
            if (currentMax > maxSoFar) {
                maxSoFar = currentMax;
            }
            if (currentMax < 0) {
                currentMax = 0;
            }
        }
        System.out.println(maxSoFar);
        sc.close();
    }
}`
  },

  {
    title: 'Reverse a String',
    slug: 'reverse-a-string',
    difficulty: 'Easy',
    tags: ['string', 'two pointers', 'basics'],
    isFacultyQuestion: false,
    description: `Given a string s, print the string reversed.`,
    inputFormat: `Line 1: A single line of text s.`,
    outputFormat: `Print the reversed string.`,
    constraints: [
      '1 <= s.length <= 10^5'
    ],
    examples: [
      {
        input: 'hello\n',
        output: 'olleh',
        explanation: 'The reverse of "hello" is "olleh".'
      },
      {
        input: 'CampusCoding\n',
        output: 'gnidoCsupmaC',
        explanation: 'Reversed case preserved.'
      }
    ],
    testCases: [
      {
        input: 'hello\n',
        expectedOutput: 'olleh',
        isHidden: false
      },
      {
        input: 'CampusCoding\n',
        expectedOutput: 'gnidoCsupmaC',
        isHidden: false
      },
      {
        input: 'a\n',
        expectedOutput: 'a',
        isHidden: true
      },
      {
        input: 'racecar\n',
        expectedOutput: 'racecar',
        isHidden: true
      },
      {
        input: '1234567890\n',
        expectedOutput: '0987654321',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextLine()) return;
        String s = sc.nextLine();
        StringBuilder sb = new StringBuilder(s);
        System.out.println(sb.reverse().toString());
        sc.close();
    }
}`
  },

  {
    title: 'Binary Search',
    slug: 'binary-search',
    difficulty: 'Easy',
    tags: ['array', 'binary search', 'searching'],
    isFacultyQuestion: true,
    description: `Given a sorted array of distinct integers nums in ascending order and an integer target, write a function to search for target in nums.

If target exists, print its 0-based index. Otherwise, print -1. Your algorithm must run in O(log n) runtime complexity.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated sorted integers nums[i].
Line 3: An integer target.`,
    outputFormat: `Print the 0-based index of target if found, otherwise print -1.`,
    constraints: [
      '1 <= n <= 10^5',
      '-10^9 <= nums[i], target <= 10^9',
      'nums is sorted in strictly ascending order.'
    ],
    examples: [
      {
        input: '6\n-1 0 3 5 9 12\n9\n',
        output: '4',
        explanation: '9 exists in nums and its index is 4.'
      },
      {
        input: '6\n-1 0 3 5 9 12\n2\n',
        output: '-1',
        explanation: '2 does not exist in nums so return -1.'
      }
    ],
    testCases: [
      {
        input: '6\n-1 0 3 5 9 12\n9\n',
        expectedOutput: '4',
        isHidden: false
      },
      {
        input: '6\n-1 0 3 5 9 12\n2\n',
        expectedOutput: '-1',
        isHidden: false
      },
      {
        input: '1\n5\n5\n',
        expectedOutput: '0',
        isHidden: true
      },
      {
        input: '5\n10 20 30 40 50\n10\n',
        expectedOutput: '0',
        isHidden: true
      },
      {
        input: '5\n10 20 30 40 50\n50\n',
        expectedOutput: '4',
        isHidden: true
      },
      {
        input: '7\n-10 -5 0 3 7 11 15\n100\n',
        expectedOutput: '-1',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int target = sc.nextInt();
        int l = 0, r = n - 1, ans = -1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (a[mid] == target) { ans = mid; break; }
            else if (a[mid] < target) l = mid + 1;
            else r = mid - 1;
        }
        System.out.println(ans);
        sc.close();
    }
}`
  },

  {
    title: 'Find Missing Number',
    slug: 'find-missing-number',
    difficulty: 'Easy',
    tags: ['array', 'math', 'bit manipulation'],
    isFacultyQuestion: false,
    description: `Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.`,
    inputFormat: `Line 1: An integer n representing the upper bound of range [0, n].
Line 2: n distinct space-separated integers in range [0, n] (array size is n).`,
    outputFormat: `Print the missing integer from the range [0, n].`,
    constraints: [
      '1 <= n <= 10^5',
      '0 <= nums[i] <= n',
      'All the numbers of nums are unique.'
    ],
    examples: [
      {
        input: '3\n3 0 1\n',
        output: '2',
        explanation: 'n = 3 since there are 3 numbers, so all numbers are in the range [0,3]. 2 is the missing number.'
      },
      {
        input: '2\n0 1\n',
        output: '2',
        explanation: 'n = 2, all numbers in [0,2]. 2 is the missing number.'
      }
    ],
    testCases: [
      {
        input: '3\n3 0 1\n',
        expectedOutput: '2',
        isHidden: false
      },
      {
        input: '2\n0 1\n',
        expectedOutput: '2',
        isHidden: false
      },
      {
        input: '1\n0\n',
        expectedOutput: '1',
        isHidden: true
      },
      {
        input: '1\n1\n',
        expectedOutput: '0',
        isHidden: true
      },
      {
        input: '9\n9 6 4 2 3 5 7 0 1\n',
        expectedOutput: '8',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long expected = (long) n * (n + 1) / 2;
        long sum = 0;
        for (int i = 0; i < n; i++) {
            sum += sc.nextLong();
        }
        System.out.println(expected - sum);
        sc.close();
    }
}`
  },

  {
    title: 'Contains Duplicate',
    slug: 'contains-duplicate',
    difficulty: 'Easy',
    tags: ['array', 'hash table', 'fundamentals'],
    isFacultyQuestion: false,
    description: `Given an integer array nums, print "true" if any value appears at least twice in the array, and print "false" if every element is distinct.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].`,
    outputFormat: `Print "true" if duplicates exist, otherwise print "false".`,
    constraints: [
      '1 <= n <= 10^5',
      '-10^9 <= nums[i] <= 10^9'
    ],
    examples: [
      {
        input: '4\n1 2 3 1\n',
        output: 'true',
        explanation: '1 appears twice.'
      },
      {
        input: '4\n1 2 3 4\n',
        output: 'false',
        explanation: 'All elements are distinct.'
      }
    ],
    testCases: [
      {
        input: '4\n1 2 3 1\n',
        expectedOutput: 'true',
        isHidden: false
      },
      {
        input: '4\n1 2 3 4\n',
        expectedOutput: 'false',
        isHidden: false
      },
      {
        input: '10\n1 1 1 3 3 4 3 2 4 2\n',
        expectedOutput: 'true',
        isHidden: true
      },
      {
        input: '1\n100\n',
        expectedOutput: 'false',
        isHidden: true
      },
      {
        input: '5\n-1 -2 -3 -4 -1\n',
        expectedOutput: 'true',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        Set<Integer> set = new HashSet<>();
        boolean hasDuplicate = false;
        for (int i = 0; i < n; i++) {
            int val = sc.nextInt();
            if (!set.add(val)) {
                hasDuplicate = true;
            }
        }
        System.out.println(hasDuplicate ? "true" : "false");
        sc.close();
    }
}`
  },

  {
    title: 'Best Time to Buy and Sell Stock',
    slug: 'best-time-to-buy-and-sell-stock',
    difficulty: 'Easy',
    tags: ['array', 'dynamic programming', 'greedy'],
    isFacultyQuestion: true,
    description: `You are given an array prices where prices[i] is the price of a given stock on the ith day.

You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.

Print the maximum profit you can achieve from this transaction. If you cannot achieve any profit, print 0.`,
    inputFormat: `Line 1: An integer n representing number of days.
Line 2: n space-separated integers prices[i].`,
    outputFormat: `Print the maximum profit integer.`,
    constraints: [
      '1 <= n <= 10^5',
      '0 <= prices[i] <= 10^4'
    ],
    examples: [
      {
        input: '6\n7 1 5 3 6 4\n',
        output: '5',
        explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5.'
      },
      {
        input: '5\n7 6 4 3 1\n',
        output: '0',
        explanation: 'In this case, no transactions are done and the max profit = 0.'
      }
    ],
    testCases: [
      {
        input: '6\n7 1 5 3 6 4\n',
        expectedOutput: '5',
        isHidden: false
      },
      {
        input: '5\n7 6 4 3 1\n',
        expectedOutput: '0',
        isHidden: false
      },
      {
        input: '1\n10\n',
        expectedOutput: '0',
        isHidden: true
      },
      {
        input: '4\n1 2 3 4\n',
        expectedOutput: '3',
        isHidden: true
      },
      {
        input: '7\n2 4 1 7 8 2 10\n',
        expectedOutput: '9',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        if (n <= 1) {
            System.out.println(0);
            return;
        }
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int i = 0; i < n; i++) {
            int p = sc.nextInt();
            if (p < minPrice) minPrice = p;
            else if (p - minPrice > maxProfit) maxProfit = p - minPrice;
        }
        System.out.println(maxProfit);
        sc.close();
    }
}`
  },

  {
    title: 'Valid Anagram',
    slug: 'valid-anagram',
    difficulty: 'Easy',
    tags: ['string', 'hash table', 'fundamentals'],
    isFacultyQuestion: false,
    description: `Given two strings s and t, print "true" if t is an anagram of s, and "false" otherwise.

An anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.`,
    inputFormat: `Line 1: String s.
Line 2: String t.`,
    outputFormat: `Print "true" if anagram, otherwise "false".`,
    constraints: [
      '1 <= s.length, t.length <= 5 * 10^4',
      's and t consist of lowercase English letters.'
    ],
    examples: [
      {
        input: 'anagram\nnagaram\n',
        output: 'true',
        explanation: 'Both words contain the same characters with the same frequencies.'
      },
      {
        input: 'rat\ncar\n',
        output: 'false',
        explanation: 'Characters do not match.'
      }
    ],
    testCases: [
      {
        input: 'anagram\nnagaram\n',
        expectedOutput: 'true',
        isHidden: false
      },
      {
        input: 'rat\ncar\n',
        expectedOutput: 'false',
        isHidden: false
      },
      {
        input: 'a\na\n',
        expectedOutput: 'true',
        isHidden: true
      },
      {
        input: 'ab\na\n',
        expectedOutput: 'false',
        isHidden: true
      },
      {
        input: 'listen\nsilent\n',
        expectedOutput: 'true',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) {
            System.out.println("true");
            return;
        }
        String s = sc.next().trim();
        if (!sc.hasNext()) {
            System.out.println("false");
            return;
        }
        String t = sc.next().trim();
        if (s.length() != t.length()) {
            System.out.println("false");
            return;
        }
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
            freq[t.charAt(i) - 'a']--;
        }
        for (int c : freq) {
            if (c != 0) {
                System.out.println("false");
                return;
            }
        }
        System.out.println("true");
        sc.close();
    }
}`
  },

  {
    title: 'Merge Two Sorted Arrays',
    slug: 'merge-two-sorted-arrays',
    difficulty: 'Easy',
    tags: ['array', 'two pointers', 'sorting'],
    isFacultyQuestion: true,
    description: `Given two sorted integer arrays arr1 of size n and arr2 of size m, merge them into a single sorted array and print the resulting elements separated by spaces.`,
    inputFormat: `Line 1: Two integers n and m.
Line 2: n space-separated sorted integers arr1[i].
Line 3: m space-separated sorted integers arr2[j].`,
    outputFormat: `Print the merged sorted array elements separated by a single space.`,
    constraints: [
      '0 <= n, m <= 10^5',
      'n + m >= 1',
      '-10^9 <= arr1[i], arr2[j] <= 10^9'
    ],
    examples: [
      {
        input: '3 3\n1 2 3\n2 5 6\n',
        output: '1 2 2 3 5 6',
        explanation: 'Arrays merged in non-decreasing order.'
      },
      {
        input: '1 0\n1\n\n',
        output: '1',
        explanation: 'arr2 is empty, result is [1].'
      }
    ],
    testCases: [
      {
        input: '3 3\n1 2 3\n2 5 6\n',
        expectedOutput: '1 2 2 3 5 6',
        isHidden: false
      },
      {
        input: '1 0\n1\n\n',
        expectedOutput: '1',
        isHidden: false
      },
      {
        input: '4 4\n1 3 5 7\n2 4 6 8\n',
        expectedOutput: '1 2 3 4 5 6 7 8',
        isHidden: true
      },
      {
        input: '2 3\n-5 0\n-10 -2 5\n',
        expectedOutput: '-10 -5 -2 0 5',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int m = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int[] b = new int[m];
        for (int i = 0; i < m; i++) b[i] = sc.nextInt();
        int i = 0, j = 0;
        StringBuilder sb = new StringBuilder();
        while (i < n && j < m) {
            if (a[i] <= b[j]) {
                sb.append(a[i++]).append(" ");
            } else {
                sb.append(b[j++]).append(" ");
            }
        }
        while (i < n) sb.append(a[i++]).append(" ");
        while (j < m) sb.append(b[j++]).append(" ");
        System.out.println(sb.toString().trim());
        sc.close();
    }
}`
  },

  {
    title: 'Move Zeroes',
    slug: 'move-zeroes',
    difficulty: 'Easy',
    tags: ['array', 'two pointers'],
    isFacultyQuestion: false,
    description: `Given an integer array nums, move all 0's to the end of it while maintaining the relative order of the non-zero elements.

You must do this in-place without making a copy of the array.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].`,
    outputFormat: `Print the modified array elements separated by spaces.`,
    constraints: [
      '1 <= n <= 10^5',
      '-2^31 <= nums[i] <= 2^31 - 1'
    ],
    examples: [
      {
        input: '5\n0 1 0 3 12\n',
        output: '1 3 12 0 0',
        explanation: '0s shifted to end, non-zeros preserve order.'
      },
      {
        input: '1\n0\n',
        output: '0',
        explanation: 'Single element array.'
      }
    ],
    testCases: [
      {
        input: '5\n0 1 0 3 12\n',
        expectedOutput: '1 3 12 0 0',
        isHidden: false
      },
      {
        input: '1\n0\n',
        expectedOutput: '0',
        isHidden: false
      },
      {
        input: '4\n1 2 3 4\n',
        expectedOutput: '1 2 3 4',
        isHidden: true
      },
      {
        input: '4\n0 0 0 1\n',
        expectedOutput: '1 0 0 0',
        isHidden: true
      },
      {
        input: '6\n4 0 5 0 0 6\n',
        expectedOutput: '4 5 6 0 0 0',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        int pos = 0;
        for (int i = 0; i < n; i++) {
            int val = sc.nextInt();
            if (val != 0) nums[pos++] = val;
        }
        while (pos < n) nums[pos++] = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            sb.append(nums[i]);
            if (i < n - 1) sb.append(" ");
        }
        System.out.println(sb.toString());
        sc.close();
    }
}`
  },

  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    difficulty: 'Easy',
    tags: ['dynamic programming', 'math', 'recursion'],
    isFacultyQuestion: false,
    description: `You are climbing a staircase. It takes n steps to reach the top.

Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    inputFormat: `Line 1: A single integer n.`,
    outputFormat: `Print the total number of distinct ways to climb to the top.`,
    constraints: [
      '1 <= n <= 45'
    ],
    examples: [
      {
        input: '2\n',
        output: '2',
        explanation: 'There are two ways: 1 step + 1 step, or 2 steps.'
      },
      {
        input: '3\n',
        output: '3',
        explanation: 'There are three ways: 1+1+1, 1+2, or 2+1.'
      }
    ],
    testCases: [
      {
        input: '2\n',
        expectedOutput: '2',
        isHidden: false
      },
      {
        input: '3\n',
        expectedOutput: '3',
        isHidden: false
      },
      {
        input: '1\n',
        expectedOutput: '1',
        isHidden: true
      },
      {
        input: '5\n',
        expectedOutput: '8',
        isHidden: true
      },
      {
        input: '10\n',
        expectedOutput: '89',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        if (n <= 1) {
            System.out.println(1);
            return;
        }
        long a = 1, b = 2;
        for (int i = 3; i <= n; i++) {
            long c = a + b;
            a = b;
            b = c;
        }
        System.out.println(b);
        sc.close();
    }
}`
  },

  {
    title: 'Majority Element',
    slug: 'majority-element',
    difficulty: 'Easy',
    tags: ['array', 'boyer-moore', 'counting'],
    isFacultyQuestion: true,
    description: `Given an array nums of size n, return the majority element.

The majority element is the element that appears strictly more than floor(n / 2) times. You may assume that the majority element always exists in the array.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].`,
    outputFormat: `Print the majority integer.`,
    constraints: [
      '1 <= n <= 10^5',
      '-10^9 <= nums[i] <= 10^9'
    ],
    examples: [
      {
        input: '3\n3 2 3\n',
        output: '3',
        explanation: '3 appears 2 times out of 3, which is > 1.5.'
      },
      {
        input: '7\n2 2 1 1 1 2 2\n',
        output: '2',
        explanation: '2 appears 4 times out of 7.'
      }
    ],
    testCases: [
      {
        input: '3\n3 2 3\n',
        expectedOutput: '3',
        isHidden: false
      },
      {
        input: '7\n2 2 1 1 1 2 2\n',
        expectedOutput: '2',
        isHidden: false
      },
      {
        input: '1\n99\n',
        expectedOutput: '99',
        isHidden: true
      },
      {
        input: '5\n6 5 5 6 5\n',
        expectedOutput: '5',
        isHidden: true
      },
      {
        input: '6\n10 10 10 10 2 3\n',
        expectedOutput: '10',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int candidate = 0, count = 0;
        for (int i = 0; i < n; i++) {
            int val = sc.nextInt();
            if (count == 0) {
                candidate = val;
                count = 1;
            } else if (val == candidate) {
                count++;
            } else {
                count--;
            }
        }
        System.out.println(candidate);
        sc.close();
    }
}`
  },

  {
    title: 'Valid Palindrome',
    slug: 'valid-palindrome',
    difficulty: 'Easy',
    tags: ['string', 'two pointers'],
    isFacultyQuestion: false,
    description: `A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.

Given a string s, print "true" if it is a palindrome, or "false" otherwise.`,
    inputFormat: `Line 1: A single line string s.`,
    outputFormat: `Print "true" if palindrome, otherwise "false".`,
    constraints: [
      '1 <= s.length <= 2 * 10^5'
    ],
    examples: [
      {
        input: 'A man, a plan, a canal: Panama\n',
        output: 'true',
        explanation: '"amanaplanacanalpanama" is a palindrome.'
      },
      {
        input: 'race a car\n',
        output: 'false',
        explanation: '"raceacar" is not a palindrome.'
      }
    ],
    testCases: [
      {
        input: 'A man, a plan, a canal: Panama\n',
        expectedOutput: 'true',
        isHidden: false
      },
      {
        input: 'race a car\n',
        expectedOutput: 'false',
        isHidden: false
      },
      {
        input: ' \n',
        expectedOutput: 'true',
        isHidden: true
      },
      {
        input: '0P\n',
        expectedOutput: 'false',
        isHidden: true
      },
      {
        input: 'ab_a\n',
        expectedOutput: 'true',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextLine()) {
            System.out.println("true");
            return;
        }
        String s = sc.nextLine();
        int l = 0, r = s.length() - 1;
        boolean ok = true;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
                ok = false;
                break;
            }
            l++;
            r--;
        }
        System.out.println(ok ? "true" : "false");
        sc.close();
    }
}`
  },

  {
    title: 'Product of Array Except Self',
    slug: 'product-of-array-except-self',
    difficulty: 'Medium',
    tags: ['array', 'prefix sum'],
    isFacultyQuestion: true,
    description: `Given an integer array nums of length n, print an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].

The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer. You must write an algorithm that runs in O(n) time and without using the division operation.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].`,
    outputFormat: `Print n space-separated integers representing the resulting products.`,
    constraints: [
      '2 <= n <= 10^5',
      '-30 <= nums[i] <= 30'
    ],
    examples: [
      {
        input: '4\n1 2 3 4\n',
        output: '24 12 8 6',
        explanation: 'answer[0] = 2*3*4 = 24, answer[1] = 1*3*4 = 12, etc.'
      },
      {
        input: '5\n-1 1 0 -3 3\n',
        output: '0 0 9 0 0',
        explanation: '0 handling.'
      }
    ],
    testCases: [
      {
        input: '4\n1 2 3 4\n',
        expectedOutput: '24 12 8 6',
        isHidden: false
      },
      {
        input: '5\n-1 1 0 -3 3\n',
        expectedOutput: '0 0 9 0 0',
        isHidden: false
      },
      {
        input: '2\n5 2\n',
        expectedOutput: '2 5',
        isHidden: true
      },
      {
        input: '4\n2 3 0 0\n',
        expectedOutput: '0 0 0 0',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long[] nums = new long[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextLong();
        long[] res = new long[n];
        res[0] = 1;
        for (int i = 1; i < n; i++) {
            res[i] = res[i - 1] * nums[i - 1];
        }
        long right = 1;
        for (int i = n - 1; i >= 0; i--) {
            res[i] *= right;
            right *= nums[i];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            sb.append(res[i]);
            if (i < n - 1) sb.append(" ");
        }
        System.out.println(sb.toString());
        sc.close();
    }
}`
  },

  {
    title: 'Rotate Array',
    slug: 'rotate-array',
    difficulty: 'Medium',
    tags: ['array', 'two pointers'],
    isFacultyQuestion: false,
    description: `Given an integer array nums, rotate the array to the right by k steps, where k is non-negative.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].
Line 3: An integer k.`,
    outputFormat: `Print the rotated array elements separated by spaces.`,
    constraints: [
      '1 <= n <= 10^5',
      '-2^31 <= nums[i] <= 2^31 - 1',
      '0 <= k <= 10^5'
    ],
    examples: [
      {
        input: '7\n1 2 3 4 5 6 7\n3\n',
        output: '5 6 7 1 2 3 4',
        explanation: 'Rotate 1 step: 7 1 2 3 4 5 6; 2 steps: 6 7 1 2 3 4 5; 3 steps: 5 6 7 1 2 3 4.'
      },
      {
        input: '4\n-1 -100 3 99\n2\n',
        output: '3 99 -1 -100',
        explanation: 'Rotate 2 steps to right.'
      }
    ],
    testCases: [
      {
        input: '7\n1 2 3 4 5 6 7\n3\n',
        expectedOutput: '5 6 7 1 2 3 4',
        isHidden: false
      },
      {
        input: '4\n-1 -100 3 99\n2\n',
        expectedOutput: '3 99 -1 -100',
        isHidden: false
      },
      {
        input: '1\n10\n5\n',
        expectedOutput: '10',
        isHidden: true
      },
      {
        input: '3\n1 2 3\n0\n',
        expectedOutput: '1 2 3',
        isHidden: true
      },
      {
        input: '5\n10 20 30 40 50\n7\n',
        expectedOutput: '40 50 10 20 30',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    private static void reverse(int[] a, int i, int j) {
        while (i < j) {
            int temp = a[i];
            a[i] = a[j];
            a[j] = temp;
            i++; j--;
        }
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int k = sc.nextInt() % n;
        if (k < 0) k += n;
        reverse(nums, 0, n - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            sb.append(nums[i]);
            if (i < n - 1) sb.append(" ");
        }
        System.out.println(sb.toString());
        sc.close();
    }
}`
  },

  {
    title: 'Container With Most Water',
    slug: 'container-with-most-water',
    difficulty: 'Medium',
    tags: ['array', 'two pointers', 'greedy'],
    isFacultyQuestion: true,
    description: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Print the maximum amount of water a container can store.`,
    inputFormat: `Line 1: An integer n representing number of vertical lines.
Line 2: n space-separated integers height[i].`,
    outputFormat: `Print the maximum water area integer.`,
    constraints: [
      '2 <= n <= 10^5',
      '0 <= height[i] <= 10^4'
    ],
    examples: [
      {
        input: '9\n1 8 6 2 5 4 8 3 7\n',
        output: '49',
        explanation: 'Max area between index 1 (height 8) and index 8 (height 7): min(8, 7) * (8 - 1) = 7 * 7 = 49.'
      },
      {
        input: '2\n1 1\n',
        output: '1',
        explanation: 'Area = min(1, 1) * 1 = 1.'
      }
    ],
    testCases: [
      {
        input: '9\n1 8 6 2 5 4 8 3 7\n',
        expectedOutput: '49',
        isHidden: false
      },
      {
        input: '2\n1 1\n',
        expectedOutput: '1',
        isHidden: false
      },
      {
        input: '5\n4 3 2 1 4\n',
        expectedOutput: '16',
        isHidden: true
      },
      {
        input: '5\n1 2 4 3 1\n',
        expectedOutput: '4',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long[] h = new long[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextLong();
        int l = 0, r = n - 1;
        long maxArea = 0;
        while (l < r) {
            long current = Math.min(h[l], h[r]) * (r - l);
            if (current > maxArea) maxArea = current;
            if (h[l] < h[r]) l++;
            else r--;
        }
        System.out.println(maxArea);
        sc.close();
    }
}`
  },

  {
    title: 'Coin Change',
    slug: 'coin-change',
    difficulty: 'Medium',
    tags: ['dynamic programming', 'knapsack'],
    isFacultyQuestion: false,
    description: `You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.

Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, print -1.

You may assume that you have an infinite number of each kind of coin.`,
    inputFormat: `Line 1: An integer n representing number of coin types.
Line 2: n space-separated integers coins[i].
Line 3: An integer amount.`,
    outputFormat: `Print the fewest coins needed, or -1 if impossible.`,
    constraints: [
      '1 <= n <= 12',
      '1 <= coins[i] <= 2^31 - 1',
      '0 <= amount <= 10^4'
    ],
    examples: [
      {
        input: '3\n1 2 5\n11\n',
        output: '3',
        explanation: '11 = 5 + 5 + 1 (3 coins).'
      },
      {
        input: '1\n2\n3\n',
        output: '-1',
        explanation: 'Cannot make 3 using only 2.'
      }
    ],
    testCases: [
      {
        input: '3\n1 2 5\n11\n',
        expectedOutput: '3',
        isHidden: false
      },
      {
        input: '1\n2\n3\n',
        expectedOutput: '-1',
        isHidden: false
      },
      {
        input: '1\n1\n0\n',
        expectedOutput: '0',
        isHidden: true
      },
      {
        input: '3\n2 5 10\n15\n',
        expectedOutput: '2',
        isHidden: true
      },
      {
        input: '2\n3 7\n11\n',
        expectedOutput: '-1',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();
        int amount = sc.nextInt();
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int i = 1; i <= amount; i++) {
            for (int coin : coins) {
                if (i >= coin) {
                    dp[i] = Math.min(dp[i], dp[i - coin] + 1);
                }
            }
        }
        System.out.println(dp[amount] > amount ? -1 : dp[amount]);
        sc.close();
    }
}`
  },

  {
    title: 'Find Peak Element',
    slug: 'find-peak-element',
    difficulty: 'Medium',
    tags: ['array', 'binary search'],
    isFacultyQuestion: false,
    description: `A peak element is an element that is strictly greater than its neighbors.

Given a 0-indexed integer array nums, find a peak element, and print its index. If the array contains multiple peaks, print the index to any of the peaks.

You may imagine that nums[-1] = nums[n] = -infinity. In other words, an element is always considered to be strictly greater than a neighbor that is outside the array.`,
    inputFormat: `Line 1: An integer n representing array size.
Line 2: n space-separated integers nums[i].`,
    outputFormat: `Print the index of any peak element.`,
    constraints: [
      '1 <= n <= 10^5',
      '-2^31 <= nums[i] <= 2^31 - 1',
      'nums[i] != nums[i + 1] for all valid i.'
    ],
    examples: [
      {
        input: '4\n1 2 3 1\n',
        output: '2',
        explanation: '3 is a peak element and your function should return the index number 2.'
      },
      {
        input: '7\n1 2 1 3 5 6 4\n',
        output: '5',
        explanation: 'Your function can return either index 1 where peak is 2, or index 5 where peak is 6.'
      }
    ],
    testCases: [
      {
        input: '4\n1 2 3 1\n',
        expectedOutput: '2',
        isHidden: false
      },
      {
        input: '1\n10\n',
        expectedOutput: '0',
        isHidden: false
      },
      {
        input: '2\n1 2\n',
        expectedOutput: '1',
        isHidden: true
      },
      {
        input: '3\n3 2 1\n',
        expectedOutput: '0',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        int l = 0, r = n - 1;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (a[mid] > a[mid + 1]) {
                r = mid;
            } else {
                l = mid + 1;
            }
        }
        System.out.println(l);
        sc.close();
    }
}`
  },

  {
    title: 'Trapping Rain Water',
    slug: 'trapping-rain-water',
    difficulty: 'Hard',
    tags: ['array', 'two pointers', 'dynamic programming'],
    isFacultyQuestion: true,
    description: `Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.`,
    inputFormat: `Line 1: An integer n representing number of elevation bars.
Line 2: n space-separated non-negative integers height[i].`,
    outputFormat: `Print a single integer representing total units of trapped rain water.`,
    constraints: [
      '1 <= n <= 2 * 10^5',
      '0 <= height[i] <= 10^5'
    ],
    examples: [
      {
        input: '12\n0 1 0 2 1 0 1 3 2 1 2 1\n',
        output: '6',
        explanation: '6 units of rain water are trapped.'
      },
      {
        input: '6\n4 2 0 3 2 5\n',
        output: '9',
        explanation: '9 units of water trapped between elevation peaks.'
      }
    ],
    testCases: [
      {
        input: '12\n0 1 0 2 1 0 1 3 2 1 2 1\n',
        expectedOutput: '6',
        isHidden: false
      },
      {
        input: '6\n4 2 0 3 2 5\n',
        expectedOutput: '9',
        isHidden: false
      },
      {
        input: '3\n2 0 2\n',
        expectedOutput: '2',
        isHidden: true
      },
      {
        input: '3\n3 2 1\n',
        expectedOutput: '0',
        isHidden: true
      },
      {
        input: '1\n5\n',
        expectedOutput: '0',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long[] h = new long[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextLong();
        int l = 0, r = n - 1;
        long leftMax = 0, rightMax = 0, water = 0;
        while (l <= r) {
            if (h[l] <= h[r]) {
                if (h[l] >= leftMax) leftMax = h[l];
                else water += leftMax - h[l];
                l++;
            } else {
                if (h[r] >= rightMax) rightMax = h[r];
                else water += rightMax - h[r];
                r--;
            }
        }
        System.out.println(water);
        sc.close();
    }
}`
  },

  {
    title: 'Longest Palindromic Substring',
    slug: 'longest-palindromic-substring',
    difficulty: 'Medium',
    tags: ['string', 'dynamic programming', 'two pointers'],
    isFacultyQuestion: false,
    description: `Given a string s, print the longest palindromic substring in s. If there are multiple substrings of the same maximum length, print the first one that appears.`,
    inputFormat: `Line 1: A single line string s.`,
    outputFormat: `Print the longest palindromic substring.`,
    constraints: [
      '1 <= s.length <= 1000',
      's consist of only digits and English letters.'
    ],
    examples: [
      {
        input: 'babad\n',
        output: 'bab',
        explanation: '"aba" is also a valid answer, but "bab" appears first.'
      },
      {
        input: 'cbbd\n',
        output: 'bb',
        explanation: 'Longest palindrome is "bb".'
      }
    ],
    testCases: [
      {
        input: 'babad\n',
        expectedOutput: 'bab',
        isHidden: false
      },
      {
        input: 'cbbd\n',
        expectedOutput: 'bb',
        isHidden: false
      },
      {
        input: 'a\n',
        expectedOutput: 'a',
        isHidden: true
      },
      {
        input: 'racecar\n',
        expectedOutput: 'racecar',
        isHidden: true
      },
      {
        input: 'aacabdkalg12321x\n',
        expectedOutput: '12321',
        isHidden: true
      }
    ],
    referenceLanguage: 'java',
    referenceSolution: `import java.util.*;

public class Solution {
    private static int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            l--; r++;
        }
        return r - l - 1;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String s = sc.next().trim();
        if (s.length() <= 1) {
            System.out.println(s);
            return;
        }
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            int len1 = expand(s, i, i);
            int len2 = expand(s, i, i + 1);
            int len = Math.max(len1, len2);
            if (len > end - start + 1) {
                start = i - (len - 1) / 2;
                end = i + len / 2;
            }
        }
        System.out.println(s.substring(start, end + 1));
        sc.close();
    }
}`
  }
];

module.exports = {
  CURATED_QUESTIONS,
};
