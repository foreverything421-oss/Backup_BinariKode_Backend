const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');

const searchInputs = [];
for (const n of [1, 2, 3, 4, 5, 10, 25, 100, 1000]) {
  const values = Array.from({ length: n }, (_, i) => i * 3 - n);
  for (const target of new Set([values[0], values[Math.floor(n / 2)], values[n - 1], values[0] - 1, values[n - 1] + 1])) {
    searchInputs.push(`${n}\n${values.join(' ')}\n${target}\n`);
  }
}
const stockArrays = [
  [0], [1], [0, 0], [1, 0], [0, 1], [3, 2, 1], [1, 2, 3],
  [2, 1, 2], [2, 4, 1], [10, 1, 10], [1, 10, 1],
  [5, 5, 5, 5], [1, 5, 1, 5], [5, 1, 5, 1],
  [10000, 0, 10000], [0, 10000, 0], [9, 8, 7, 6, 5, 4],
  [4, 2, 6, 1, 7, 3], [3, 8, 2, 5, 1, 9],
  Array.from({ length: 1000 }, (_, i) => i % 100),
  Array.from({ length: 1000 }, (_, i) => 999 - i),
];

const specifications = {
  'binary-search': {
    title: 'Binary Search', inputs: searchInputs,
    answer: (input) => {
      const [, line, target] = input.trim().split('\n');
      return String(line.split(' ').map(Number).indexOf(Number(target)));
    },
  },
  'climbing-stairs': {
    title: 'Climbing Stairs', inputs: Array.from({ length: 45 }, (_, i) => `${i + 1}\n`),
    answer: (input) => {
      const n = Number(input.trim());
      let a = 1n, b = 1n;
      for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
      return String(b);
    },
  },
  'best-time-to-buy-and-sell-stock': {
    title: 'Best Time to Buy and Sell Stock',
    inputs: stockArrays.map((arr) => `${arr.length}\n${arr.join(' ')}\n`),
    answer: (input) => {
      const values = input.trim().split('\n')[1].split(' ').map(Number);
      let best = 0;
      for (let buy = 0; buy < values.length; buy++) {
        for (let sell = buy + 1; sell < values.length; sell++) best = Math.max(best, values[sell] - values[buy]);
      }
      return String(best);
    },
  },
};

for (const spec of Object.values(specifications)) {
  spec.testCases = spec.inputs.map((input) => ({ input, expectedOutput: spec.answer(input), isHidden: true }));
  spec.referenceSolution = CURATED_QUESTIONS.find((q) => q.title === spec.title).referenceSolution;
}

module.exports = { specifications };
