const fib = (n) => {
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
};
const numberCases = (values, answer) => [...new Set(values)].map((n) => ({
  input: `${n}\n`, expectedOutput: String(answer(n)), isHidden: true,
}));
const powerValues = [-2147483648, -1024, -2, -1, 0, 1, 2, 3, 4, 5, 7, 8, 15, 16, 17,
  31, 32, 63, 64, 127, 128, 255, 256, 1023, 1024, 65535, 65536, 1073741824, 2147483647];
const sqrtValues = [...Array.from({ length: 25 }, (_, i) => i), 99, 100, 101, 9999, 10000,
  10001, 2147395599, 2147395600, 2147395601, 2147483647];
const squareValues = [...Array.from({ length: 30 }, (_, i) => i + 1), 99, 100, 101,
  2147395599, 2147395600, 2147395601, 2147483647];
const insertCases = [];
for (const n of [1, 2, 3, 4, 5, 10, 25, 100]) {
  const a = Array.from({ length: n }, (_, i) => i * 3 - n);
  for (const target of new Set([a[0] - 1, a[0], a[Math.floor(n / 2)] - 1, a[Math.floor(n / 2)], a[n - 1], a[n - 1] + 1])) {
    const position = a.findIndex((value) => value >= target);
    insertCases.push({ input: `${n}\n${a.join(' ')}\n${target}\n`,
      expectedOutput: String(position === -1 ? n : position), isHidden: true });
  }
}
const python = {
  fib: `import sys
n=int(sys.stdin.readline())
a,b=0,1
for _ in range(n): a,b=b,a+b
print(a)\n`,
  power: `n=int(input())
print(str(n>0 and (n & (n-1))==0).lower())\n`,
  sqrt: `x=int(input())
lo,hi=0,x
while lo<=hi:
    mid=(lo+hi)//2
    if mid*mid<=x: lo=mid+1
    else: hi=mid-1
print(hi)\n`,
  insert: `import sys
n=int(sys.stdin.readline())
a=list(map(int,sys.stdin.readline().split()))
target=int(sys.stdin.readline())
lo,hi=0,n
while lo<hi:
    mid=(lo+hi)//2
    if a[mid]<target: lo=mid+1
    else: hi=mid
print(lo)\n`,
  square: `n=int(input())
lo,hi=1,n
found=False
while lo<=hi:
    mid=(lo+hi)//2
    if mid*mid==n: found=True; break
    if mid*mid<n: lo=mid+1
    else: hi=mid-1
print(str(found).lower())\n`,
};
const specifications = {
  'Fibonacci Number': {
    referenceSolution: python.fib, testCases: numberCases(Array.from({ length: 31 }, (_, i) => i), fib),
    description: 'Given n, compute the Fibonacci number F(n). F(0) = 0, F(1) = 1, and F(n) = F(n - 1) + F(n - 2) for n >= 2.',
    inputFormat: 'Read one integer n from standard input.', outputFormat: 'Print F(n) as one integer.',
  },
  'Power of Two': {
    referenceSolution: python.power, testCases: numberCases(powerValues, (n) => n > 0 && Number.isInteger(Math.log2(n))),
    description: 'Given a 32-bit signed integer n, determine whether n equals 2 raised to a non-negative integer power. Zero and negative integers are not powers of two.',
    inputFormat: 'Read one 32-bit signed integer n from standard input.',
    outputFormat: 'Print true if n is a power of two, otherwise false (lowercase).',
  },
  'Sqrt(x)': {
    referenceSolution: python.sqrt, testCases: numberCases(sqrtValues, (n) => Math.floor(Math.sqrt(n))),
    description: 'Given a non-negative integer x, find the greatest integer y such that y * y <= x. Do not use a built-in square root or exponent function in your solution.',
    inputFormat: 'Read one non-negative integer x from standard input.',
    outputFormat: 'Print the integer part of the square root of x.',
  },
  'Search Insert Position': {
    referenceSolution: python.insert, testCases: insertCases,
    description: 'Given a strictly increasing array of integers and a target, print its index if present. Otherwise print the index where the target should be inserted to keep the array sorted. Use O(log n) time.',
    inputFormat: 'Read n, then n sorted distinct integers, then the target integer.',
    outputFormat: 'Print the 0-based index of the target or its insertion position.',
  },
  'Valid Perfect Square': {
    referenceSolution: python.square, testCases: numberCases(squareValues, (n) => Number.isInteger(Math.sqrt(n))),
    description: 'Given a positive integer num, determine whether there is an integer x such that x * x = num. Do not use a built-in square root function in your solution.',
    inputFormat: 'Read one positive integer num from standard input.',
    outputFormat: 'Print true if num is a perfect square, otherwise false (lowercase).',
  },
};

module.exports = { specifications };
