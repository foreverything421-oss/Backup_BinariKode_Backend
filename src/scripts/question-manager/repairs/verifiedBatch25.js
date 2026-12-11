const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');

const rng = (seed) => {
  let state = seed;
  return (min, max) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return min + state % (max - min + 1);
  };
};
const arrays = (count, minLength, maxLength, minValue, maxValue) =>
  Array.from({ length: count }, (_, index) => {
    const next = rng(index + 147);
    return Array.from({ length: next(minLength, maxLength) }, () => next(minValue, maxValue));
  });
const arrayInput = (values) => `${values.length}\n${values.join(' ')}\n`;
const sumRange = (a, start, end) => a.slice(start, end).reduce((sum, v) => sum + v, 0);
const maxSubarray = (a) => {
  let best = -Infinity;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j <= a.length; j++) best = Math.max(best, sumRange(a, i, j));
  return best;
};
const permutations = (word) => [word, [...word].reverse().join(''), [...word].sort().join('')];
const anagramPairs = [
  ['a', 'a'], ['a', 'b'], ['ab', 'ba'], ['ab', 'aa'], ['abc', 'bca'],
  ['abc', 'abcd'], ['aabb', 'baba'], ['aabb', 'abbb'], ['listen', 'silent'],
  ['listen', 'silence'], ['zzzz', 'zzzz'], ['zzzy', 'zzzz'], ['abcdef', 'fedcba'],
  ['a'.repeat(1000) + 'b', 'b' + 'a'.repeat(1000)],
  ['a'.repeat(1000) + 'b', 'a'.repeat(1001)],
];
const mergePairs = Array.from({ length: 25 }, (_, i) => {
  const next = rng(i + 222);
  const a = Array.from({ length: i % 7 }, () => next(-20, 20)).sort((x, y) => x - y);
  const b = Array.from({ length: 1 + i % 6 }, () => next(-20, 20)).sort((x, y) => x - y);
  return [a, b];
});
const majorityArrays = Array.from({ length: 25 }, (_, i) => {
  const n = i + 1;
  const majority = i - 12;
  const a = Array.from({ length: n }, (_, index) => index < Math.floor(n / 2) + 1 ? majority : majority + index + 1);
  return i % 2 ? a.reverse() : a;
});
const palindromeStrings = [
  'a', 'Z', 'ab', 'aba', 'AbA', 'abBA', 'abca', '1a1', '1a2',
  '.,!', 'a b a', 'a b c', 'No lemon, no melon', 'Was it a car or a cat I saw?',
  '0P', 'A1a', 'A1A', 'abc_cba', 'abc_cbd', '123321',
  'a'.repeat(1000), 'a'.repeat(999) + 'b',
];
const productArrays = arrays(25, 2, 7, -3, 3);
const rotatePairs = Array.from({ length: 25 }, (_, i) => {
  const next = rng(i + 348);
  return [Array.from({ length: 1 + i % 9 }, () => next(-20, 20)), i * 7];
});
const coinPairs = Array.from({ length: 25 }, (_, i) => {
  const next = rng(i + 511);
  const coins = [...new Set(Array.from({ length: 1 + i % 5 }, () => next(1, 12)))];
  return [coins, i * 3];
});
const rainArrays = arrays(25, 1, 16, 0, 12);

const definitions = {
  'maximum-subarray-sum': {
    values: arrays(25, 1, 15, -10, 10),
    make: (a) => [arrayInput(a), String(maxSubarray(a))],
  },
  'valid-anagram': {
    values: anagramPairs,
    make: ([a, b]) => [`${a}\n${b}\n`, String(permutations(a)[2] === permutations(b)[2])],
  },
  'merge-two-sorted-arrays': {
    values: mergePairs,
    make: ([a, b]) => [`${a.length} ${b.length}\n${a.join(' ')}\n${b.join(' ')}\n`, [...a, ...b].sort((x, y) => x - y).join(' ')],
  },
  'move-zeroes': {
    values: arrays(25, 1, 15, -2, 2),
    make: (a) => [arrayInput(a), [...a.filter((v) => v !== 0), ...a.filter((v) => v === 0)].join(' ')],
  },
  'majority-element': {
    values: majorityArrays,
    make: (a) => [arrayInput(a), String([...new Set(a)].find((v) => a.filter((x) => x === v).length > a.length / 2))],
  },
  'valid-palindrome': {
    values: palindromeStrings,
    make: (s) => {
      const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, '');
      return [`${s}\n`, String(cleaned === [...cleaned].reverse().join(''))];
    },
  },
  'product-of-array-except-self': {
    values: productArrays,
    make: (a) => [arrayInput(a), a.map((_, i) => a.filter((__, j) => i !== j).reduce((product, v) => product * v, 1)).join(' ')],
  },
  'rotate-array': {
    values: rotatePairs,
    make: ([a, k]) => {
      const steps = k % a.length;
      return [`${a.length}\n${a.join(' ')}\n${k}\n`, [...a.slice(a.length - steps), ...a.slice(0, a.length - steps)].join(' ')];
    },
  },
  'container-with-most-water': {
    values: arrays(25, 2, 15, 0, 20),
    make: (a) => {
      let best = 0;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) best = Math.max(best, Math.min(a[i], a[j]) * (j - i));
      return [arrayInput(a), String(best)];
    },
  },
  'coin-change': {
    values: coinPairs,
    make: ([coins, amount]) => {
      const dp = Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (const coin of coins) for (let value = coin; value <= amount; value++) dp[value] = Math.min(dp[value], dp[value - coin] + 1);
      return [`${coins.length}\n${coins.join(' ')}\n${amount}\n`, String(Number.isFinite(dp[amount]) ? dp[amount] : -1)];
    },
  },
  'trapping-rain-water': {
    values: rainArrays,
    make: (a) => {
      let total = 0;
      for (let i = 1; i < a.length - 1; i++) {
        total += Math.max(0, Math.min(Math.max(...a.slice(0, i + 1)), Math.max(...a.slice(i))) - a[i]);
      }
      return [arrayInput(a), String(total)];
    },
  },
};

const specifications = {};
for (const [slug, definition] of Object.entries(definitions)) {
  const base = CURATED_QUESTIONS.find((q) => q.slug === slug);
  specifications[slug] = {
    title: base.title,
    referenceSolution: base.referenceSolution,
    testCases: definition.values.map((value) => {
      const [input, expectedOutput] = definition.make(value);
      return { input, expectedOutput, isHidden: true };
    }),
  };
}

module.exports = { specifications };
