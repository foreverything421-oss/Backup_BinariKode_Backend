const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');

const inputs = [
  ')', '(', '[', '}', '[]', '{}', '([])', '{[()]}', '([{}])',
  '([)]', '[(])', '([)', '({[', '])', '()(', '())',
  '{[}', '{[]}', '((()))', '(()())', '((())', '(()))',
  '({[]})[()]', '({[}])', '[]{}()[]{}()', '([{}])([{}])',
  '()'.repeat(5000), '()'.repeat(4999) + '(',
];
const stackValid = (s) => {
  const stack = [];
  const closing = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (closing[ch]) {
      if (stack.pop() !== closing[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
};
const reductionValid = (s) => {
  let current = s;
  while (true) {
    const next = current.replace(/\(\)|\[\]|\{\}/g, '');
    if (next === current) return current === '';
    current = next;
  }
};
const testCases = inputs.map((input) => ({
  input: `${input}\n`, expectedOutput: String(stackValid(input)), isHidden: true,
}));
const referenceSolution = CURATED_QUESTIONS.find((q) => q.title === 'Valid Parentheses').referenceSolution;

module.exports = { inputs, stackValid, reductionValid, testCases, referenceSolution };
