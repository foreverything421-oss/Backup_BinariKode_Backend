// Prepared repair for the imported "Valid Parenthesis String" question.
// Keep these inputs distinct from the three published examples.
const inputs = [
  ')(', '((', '))', '*(', ')*', '(*', '*)', '*)(',
  '((*', '*))', '((*)', '(*))(', '(*)))', '((**',
  '(**))', '(*()*)', '(*))(*)', '(((***', '***)))',
  '((((****))))', '((((****)))(', '*'.repeat(60),
  '('.repeat(30) + '*'.repeat(30), ')'.repeat(40) + '*'.repeat(40),
];

const greedyValid = (s) => {
  let low = 0;
  let high = 0;
  for (const char of s) {
    low += char === '(' ? 1 : -1;
    high += char === ')' ? -1 : 1;
    if (high < 0) return false;
    low = Math.max(0, low);
  }
  return low === 0;
};

// Independent state search; useful for checking the greedy oracle on short strings.
const stateValid = (s) => {
  let balances = new Set([0]);
  for (const char of s) {
    const next = new Set();
    for (const balance of balances) {
      for (const delta of char === '*' ? [-1, 0, 1] : [char === '(' ? 1 : -1]) {
        if (balance + delta >= 0) next.add(balance + delta);
      }
    }
    balances = next;
  }
  return balances.has(0);
};

const referenceSolution = `import sys

def valid(s):
    low = high = 0
    for ch in s:
        if ch == '(':
            low += 1
            high += 1
        elif ch == ')':
            low = max(0, low - 1)
            high -= 1
        else:
            low = max(0, low - 1)
            high += 1
        if high < 0:
            return False
    return low == 0

if __name__ == '__main__':
    print(str(valid(sys.stdin.readline().rstrip('\\n'))).lower())
`;

const testCases = inputs.map((input) => ({
  input: `${input}\n`,
  expectedOutput: String(greedyValid(input)),
  isHidden: true,
}));

module.exports = { inputs, greedyValid, stateValid, referenceSolution, testCases };
