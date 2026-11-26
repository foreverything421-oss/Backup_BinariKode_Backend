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
  }
];

module.exports = {
  CURATED_QUESTIONS,
};
