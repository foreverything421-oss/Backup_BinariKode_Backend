// Original draft content. This module does not insert or publish questions.
const swapPairs = [[7, -3], [0, 0], [-1, 1], [2147483647, -2147483648], [5, 5], [-9, -4],
  [0, 22], [99, 0], [-2147483648, 2147483647], [13, 42], [-100, 100], [1, -1]];
const signValues = [8, -5, 0, 1, -1, 2147483647, -2147483648, 22, -99, 1000, -1000, 7];
const cases = (rows, make) => rows.map((row, index) => ({ ...make(row), disclosure: index < 2 ? 'public_sample' : 'protected', isHidden: index >= 2 }));

const drafts = [
  {
    title: 'Swap Two Signed Integers', slug: 'foundation-swap-two-signed-integers',
    description: 'Read two signed 32-bit integers a and b. Print the value of b first, then the value of a, separated by one space. The input always contains exactly two integers. Preserve the signs and values exactly.',
    inputFormat: 'One line containing two signed 32-bit integers a and b, separated by one space.',
    outputFormat: 'Print b, one space, then a, followed by a newline.',
    constraints: ['-2147483648 <= a, b <= 2147483647'], difficulty: 'Easy', status: 'draft',
    provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: 'repository:foundationBatch.v1.js', reviewStatus: 'pending' },
    learning: { taxonomyVersion: 1, level: 'beginner', stage: 'foundation', primaryTopicId: 'variables',
      secondaryTopicIds: [], subtopicIds: ['variables.swapping'], objectiveIds: ['variables.swapping.apply'],
      patternIds: ['input-output'], prerequisiteIds: ['variables.integers'], difficultyScore: 2,
      estimatedTimeMinutes: 8, usage: ['foundation-learning'], pool: 'public_practice', reviewStatus: 'draft' },
    starterCode: {
      python: 'import sys\n\ndef main():\n    # Read two integers and print them in reverse order.\n    pass\n\nif __name__ == "__main__":\n    main()\n',
      java: 'import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Read two integers and print them in reverse order.\n        scanner.close();\n    }\n}\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main() {\n    // Read two integers and print them in reverse order.\n    return 0;\n}\n',
      c: '#include <stdio.h>\nint main(void) {\n    /* Read two integers and print them in reverse order. */\n    return 0;\n}\n',
    },
    referenceSolutions: {
      python: 'a, b = map(int, input().split())\nprint(b, a)\n',
      java: 'import java.util.*;\npublic class Solution { public static void main(String[] args) { Scanner s = new Scanner(System.in); int a = s.nextInt(), b = s.nextInt(); System.out.println(b + " " + a); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main() { int a, b; cin >> a >> b; cout << b << " " << a << "\\n"; }\n',
      c: '#include <stdio.h>\nint main(void) { int a, b; if (scanf("%d %d", &a, &b) == 2) printf("%d %d\\n", b, a); return 0; }\n',
    },
    testCases: cases(swapPairs, ([a, b]) => ({ input: `${a} ${b}\n`, expectedOutput: `${b} ${a}\n` })),
    explanations: ['The first input is 7 and the second is -3, so the output places -3 before 7.',
      'Both inputs are zero, so their order does not change the output.'],
    hints: ['Name the two input values before printing anything.', 'The output order is the reverse of the input order.'],
    timeLimitMs: 5000, memoryLimitKb: 262144,
  },
  {
    title: 'Classify an Integer by Sign', slug: 'foundation-classify-integer-sign',
    description: 'Read one signed 32-bit integer n. Print POSITIVE when n is greater than zero, NEGATIVE when n is less than zero, or ZERO when n equals zero. Print exactly one of these uppercase words.',
    inputFormat: 'One line containing one signed 32-bit integer n.',
    outputFormat: 'Print exactly POSITIVE, NEGATIVE or ZERO, followed by a newline.',
    constraints: ['-2147483648 <= n <= 2147483647'], difficulty: 'Easy', status: 'draft',
    provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: 'repository:foundationBatch.v1.js', reviewStatus: 'pending' },
    learning: { taxonomyVersion: 1, level: 'beginner', stage: 'foundation', primaryTopicId: 'conditions',
      secondaryTopicIds: [], subtopicIds: ['conditions.if-else'], objectiveIds: ['conditions.if-else.apply'],
      patternIds: ['conditional-logic'], prerequisiteIds: ['variables.integers'], difficultyScore: 2,
      estimatedTimeMinutes: 8, usage: ['foundation-learning'], pool: 'public_practice', reviewStatus: 'draft' },
    starterCode: {
      python: 'import sys\n\ndef main():\n    # Print the sign category of the integer.\n    pass\n\nif __name__ == "__main__":\n    main()\n',
      java: 'import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Print the sign category of the integer.\n        scanner.close();\n    }\n}\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main() {\n    // Print the sign category of the integer.\n    return 0;\n}\n',
      c: '#include <stdio.h>\nint main(void) {\n    /* Print the sign category of the integer. */\n    return 0;\n}\n',
    },
    referenceSolutions: {
      python: 'n = int(input())\nprint("POSITIVE" if n > 0 else "NEGATIVE" if n < 0 else "ZERO")\n',
      java: 'import java.util.*;\npublic class Solution { public static void main(String[] args) { int n = new Scanner(System.in).nextInt(); System.out.println(n > 0 ? "POSITIVE" : n < 0 ? "NEGATIVE" : "ZERO"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main() { int n; cin >> n; cout << (n > 0 ? "POSITIVE" : n < 0 ? "NEGATIVE" : "ZERO") << "\\n"; }\n',
      c: '#include <stdio.h>\nint main(void) { int n; if (scanf("%d", &n) == 1) puts(n > 0 ? "POSITIVE" : n < 0 ? "NEGATIVE" : "ZERO"); return 0; }\n',
    },
    testCases: cases(signValues, n => ({ input: `${n}\n`, expectedOutput: `${n > 0 ? 'POSITIVE' : n < 0 ? 'NEGATIVE' : 'ZERO'}\n` })),
    explanations: ['Eight is greater than zero, so it is POSITIVE.', 'Negative five is less than zero, so it is NEGATIVE.'],
    hints: ['Compare the number with zero.', 'Handle the zero case separately from the positive and negative cases.'],
    timeLimitMs: 5000, memoryLimitKb: 262144,
  },
];

for (const draft of drafts) {
  draft.examples = draft.testCases.slice(0, 2).map((testCase, index) => ({
    input: testCase.input, output: testCase.expectedOutput, explanation: draft.explanations[index],
  }));
}
module.exports = { drafts };
