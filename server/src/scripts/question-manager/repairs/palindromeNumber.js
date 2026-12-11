const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');

const values = [
  0, 1, 7, 11, 22, 99, 101, 1001, 1221, 12321, 10001,
  1234321, 1000000001, 2147447412, 2147483647, 2147483646,
  12, 100, 123, 12345, 10010, 123456789, 1000000000,
  -1, -11, -121, -2147483648,
];
const isPalindrome = (value) => {
  const text = String(value);
  return text === [...text].reverse().join('');
};
const testCases = values.map((value) => ({
  input: `${value}\n`, expectedOutput: String(isPalindrome(value)), isHidden: true,
}));
const referenceSolution = CURATED_QUESTIONS.find((q) => q.title === 'Palindrome Number').referenceSolution;

module.exports = { values, isPalindrome, testCases, referenceSolution };
