const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');

const reverseStrings = [
  'ab', 'abc', 'abcd', 'AaBb', 'abc def', 'a b c', ' leading', 'trailing ',
  '  spaces  ', '123abc', 'A1b2C3', 'Aa', 'aA', 'xyzXYZ', 'level',
  'abcdefghi', 'Z'.repeat(100), 'ab'.repeat(5000), 'a'.repeat(99999) + 'b',
];
const missingArrays = [];
for (const n of [2, 3, 4, 5, 7, 10, 20, 50, 100, 1000]) {
  for (const missing of [0, Math.floor(n / 2), n]) {
    const arr = Array.from({ length: n + 1 }, (_, i) => i).filter((v) => v !== missing);
    if (missing % 2 === 0) arr.reverse();
    missingArrays.push(arr);
  }
}
const duplicateArrays = [
  [0], [1, 1], [1, 2], [0, 0], [-1, -1], [-1, 1],
  [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [1, 2, 3, 4, 1],
  [1, 2, 3, 4, 4], [-1000000000, 0, 1000000000],
  [-1000000000, 0, -1000000000], [7, 7, 8, 9],
  [7, 8, 9, 7], Array.from({ length: 1000 }, (_, i) => i),
  [...Array.from({ length: 999 }, (_, i) => i), 0],
  Array.from({ length: 1000 }, (_, i) => i - 500),
  [...Array.from({ length: 999 }, (_, i) => i - 500), -500],
];

const specifications = {
  'reverse-a-string': {
    title: 'Reverse a String',
    inputs: reverseStrings.map((s) => `${s}\n`),
    answer: (input) => [...input.slice(0, -1)].reverse().join(''),
  },
  'find-missing-number': {
    title: 'Find Missing Number',
    inputs: missingArrays.map((arr) => `${arr.length}\n${arr.join(' ')}\n`),
    answer: (input) => {
      const [nLine, arrayLine] = input.trim().split('\n');
      const n = Number(nLine);
      const values = new Set(arrayLine.split(' ').map(Number));
      for (let i = 0; i <= n; i++) if (!values.has(i)) return String(i);
      throw new Error('No missing number');
    },
  },
  'contains-duplicate': {
    title: 'Contains Duplicate',
    inputs: duplicateArrays.map((arr) => `${arr.length}\n${arr.join(' ')}\n`),
    answer: (input) => {
      const arr = input.trim().split('\n')[1].split(' ').map(Number);
      return String(new Set(arr).size !== arr.length);
    },
  },
};

for (const spec of Object.values(specifications)) {
  spec.testCases = spec.inputs.map((input) => ({ input, expectedOutput: spec.answer(input), isHidden: true }));
  spec.referenceSolution = CURATED_QUESTIONS.find((q) => q.title === spec.title).referenceSolution;
}

module.exports = { specifications };
