const makeCases = (values, solve) => [...new Set(values)].map((value) => ({
  input: `${value}\n`, expectedOutput: String(solve(value)), isHidden: true,
}));
const reverse = (value) => {
  const result = Math.sign(value) * Number([...String(Math.abs(value))].reverse().join(''));
  return result < -2147483648 || result > 2147483647 ? 0 : result;
};
const happy = (value) => {
  const seen = new Set();
  while (value !== 1 && !seen.has(value)) {
    seen.add(value);
    value = [...String(value)].reduce((sum, digit) => sum + Number(digit) ** 2, 0);
  }
  return value === 1;
};
const ugly = (value) => {
  if (value <= 0) return false;
  for (const factor of [2, 3, 5]) while (value % factor === 0) value /= factor;
  return value === 1;
};
const steps = (value) => {
  let result = 0;
  while (value > 0) { value = value % 2 ? value - 1 : value / 2; result++; }
  return result;
};
const specifications = {
  'Reverse Integer': {
    description: 'Reverse the decimal digits of the 32-bit signed integer x, preserving its sign. Print 0 if the reversed value overflows the 32-bit signed range.',
    inputFormat: 'Read one 32-bit signed integer x.', outputFormat: 'Print the reversed integer, or 0 on overflow.',
    testCases: makeCases([-2147483648, -1563847412, -120, -101, -10, -1, 0, 1, 10, 12, 100, 101, 120, 123, 1000, 1534236469, 1463847412, 2147483647], reverse),
    referenceSolution: `x=int(input())
sign=-1 if x<0 else 1
value=sign*int(str(abs(x))[::-1])
print(value if -2147483648<=value<=2147483647 else 0)
`,
  },
  'Happy Number': {
    description: 'Repeatedly replace n by the sum of the squares of its decimal digits. Print true if the sequence reaches 1, or false if it enters a cycle.',
    inputFormat: 'Read one positive integer n.', outputFormat: 'Print true or false (lowercase).',
    testCases: makeCases([1, 2, 3, 4, 7, 10, 11, 12, 13, 19, 20, 23, 28, 31, 32, 44, 68, 82, 100, 2147483647], happy),
    referenceSolution: `n=int(input())
seen=set()
while n!=1 and n not in seen:
    seen.add(n)
    n=sum(int(d)**2 for d in str(n))
print(str(n==1).lower())
`,
  },
  'Ugly Number': {
    description: 'Print true if n is positive and has no prime factors other than 2, 3, or 5. The number 1 is considered ugly.',
    inputFormat: 'Read one 32-bit signed integer n.', outputFormat: 'Print true or false (lowercase).',
    testCases: makeCases([-2147483648, -6, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 14, 15, 25, 27, 30, 49, 64, 100, 2147483647], ugly),
    referenceSolution: `n=int(input())
if n>0:
    for p in (2,3,5):
        while n%p==0: n//=p
print(str(n==1).lower())
`,
  },
  'Hamming Distance': {
    description: 'Given two non-negative integers x and y, count the bit positions where their binary representations differ.',
    inputFormat: 'Line 1: integer x.\nLine 2: integer y.', outputFormat: 'Print the Hamming distance as one integer.',
    testCases: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 4], [3, 1], [7, 0], [7, 8], [15, 16], [1023, 0], [1023, 1024], [12345, 67890], [2147483647, 0], [2147483647, 2147483646], [1073741824, 1]].map(([x, y]) => ({
      input: `${x}\n${y}\n`, expectedOutput: String((x ^ y).toString(2).replace(/0/g, '').length), isHidden: true,
    })),
    referenceSolution: `import sys
x=int(sys.stdin.readline())
y=int(sys.stdin.readline())
value=x^y
count=0
while value:
    count+=value&1
    value>>=1
print(count)
`,
  },
  'Number of Steps to Reduce a Number to Zero': {
    description: 'Starting from non-negative num, repeatedly divide by 2 if even or subtract 1 if odd. Print the number of steps to reach zero.',
    inputFormat: 'Read one non-negative integer num.', outputFormat: 'Print the number of steps.',
    testCases: makeCases([...Array.from({ length: 30 }, (_, i) => i), 31, 63, 64, 100, 255, 256, 1000, 1000000], steps),
    referenceSolution: `n=int(input())
count=0
while n:
    n=n//2 if n%2==0 else n-1
    count+=1
print(count)
`,
  },
};

module.exports = { specifications };
