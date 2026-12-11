const make = (input, output) => ({ input, expectedOutput: String(output), isHidden: true });
const fizzBuzz = (n) => Array.from({ length: n }, (_, index) => {
  const value = index + 1;
  return value % 15 === 0 ? 'FizzBuzz' : value % 3 === 0 ? 'Fizz' : value % 5 === 0 ? 'Buzz' : String(value);
}).join(' ');
const plusArrays = [[0], [1], [8], [9], [1, 0], [1, 9], [9, 9], [1, 0, 0],
  [1, 2, 9], [1, 9, 9], [9, 9, 9], [8, 9, 9, 9], [1, 0, 0, 0, 0],
  [9, 0, 9, 9], [1, 2, 3, 4, 5], [9, 9, 9, 9, 9, 9],
  [1, ...Array(30).fill(0)], Array(50).fill(9), [8, ...Array(99).fill(9)]];
const binaryPairs = [['0', '0'], ['0', '1'], ['1', '1'], ['10', '1'], ['11', '1'],
  ['101', '10'], ['111', '1'], ['111', '111'], ['1000', '1000'], ['10101', '1010'],
  ['1'.repeat(30), '1'], ['1'.repeat(100), '1'], ['10'.repeat(40), '11'],
  ['1' + '0'.repeat(99), '1' + '0'.repeat(99)]];
const primeCount = (n) => {
  let count = 0;
  for (let candidate = 2; candidate < n; candidate++) {
    let prime = true;
    for (let divisor = 2; divisor * divisor <= candidate; divisor++) {
      if (candidate % divisor === 0) { prime = false; break; }
    }
    if (prime) count++;
  }
  return count;
};
const subsequencePairs = [['', ''], ['', 'abc'], ['a', ''], ['a', 'a'], ['a', 'b'],
  ['abc', 'abc'], ['abc', 'aabbcc'], ['abc', 'acb'], ['aaa', 'aaaa'], ['aaaa', 'aaa'],
  ['ace', 'abcde'], ['aec', 'abcde'], ['xyz', 'axbycz'], ['xyz', 'xzy'],
  ['a'.repeat(100), 'a'.repeat(1000)], ['b', 'a'.repeat(10000)]];
const isSubsequence = (s, t) => {
  let position = 0;
  for (const char of t) if (position < s.length && char === s[position]) position++;
  return position === s.length;
};

const specifications = {
  'Fizz Buzz': {
    description: 'For each integer from 1 through n, print FizzBuzz if divisible by both 3 and 5, Fizz if divisible by 3, Buzz if divisible by 5, or the integer otherwise.',
    inputFormat: 'Read one integer n.', outputFormat: 'Print the n results on one line, separated by single spaces.',
    testCases: [...Array.from({ length: 30 }, (_, i) => i + 1), 31, 45, 100, 150].map((n) => make(`${n}\n`, fizzBuzz(n))),
    referenceSolution: `n=int(input())
result=[]
for value in range(1,n+1):
    if value%15==0: result.append('FizzBuzz')
    elif value%3==0: result.append('Fizz')
    elif value%5==0: result.append('Buzz')
    else: result.append(str(value))
print(' '.join(result))
`,
  },
  'Plus One': {
    description: 'The array digits represents a non-negative integer, with the most significant digit first and no leading zero. Add one and print the resulting digits.',
    inputFormat: 'Read n, then n space-separated digits from most significant to least significant.',
    outputFormat: 'Print the resulting digits separated by single spaces.',
    testCases: plusArrays.map((digits) => make(`${digits.length}\n${digits.join(' ')}\n`, [...(BigInt(digits.join('')) + 1n).toString()].join(' '))),
    referenceSolution: `import sys
n=int(sys.stdin.readline())
digits=list(map(int,sys.stdin.readline().split()))
carry=1
for i in range(n-1,-1,-1):
    digits[i]+=carry
    carry=digits[i]//10
    digits[i]%=10
if carry: digits.insert(0,carry)
print(' '.join(map(str,digits)))
`,
  },
  'Add Binary': {
    description: 'Given two non-empty binary strings a and b, print their sum as a binary string without leading zeros.',
    inputFormat: 'Line 1: binary string a.\nLine 2: binary string b.', outputFormat: 'Print the binary sum.',
    testCases: binaryPairs.map(([a, b]) => make(`${a}\n${b}\n`, (BigInt(`0b${a}`) + BigInt(`0b${b}`)).toString(2))),
    referenceSolution: `import sys
a=sys.stdin.readline().strip()
b=sys.stdin.readline().strip()
i=len(a)-1
j=len(b)-1
carry=0
out=[]
while i>=0 or j>=0 or carry:
    total=carry
    if i>=0: total+=int(a[i]); i-=1
    if j>=0: total+=int(b[j]); j-=1
    out.append(str(total%2))
    carry=total//2
print(''.join(reversed(out)))
`,
  },
  'Count Primes': {
    description: 'Count how many prime numbers are strictly less than n. A prime has exactly two positive divisors: 1 and itself.',
    inputFormat: 'Read one non-negative integer n.', outputFormat: 'Print the number of primes less than n.',
    testCases: [...Array.from({ length: 25 }, (_, i) => i), 30, 50, 100, 101, 250, 500].map((n) => make(`${n}\n`, primeCount(n))),
    referenceSolution: `n=int(input())
prime=[True]*n
if n>0: prime[0]=False
if n>1: prime[1]=False
p=2
while p*p<n:
    if prime[p]:
        for value in range(p*p,n,p): prime[value]=False
    p+=1
print(sum(prime))
`,
  },
  'Is Subsequence': {
    description: 'Determine whether s is a subsequence of t. You may delete characters from t without changing the order of the remaining characters. The empty string is a subsequence of every string.',
    inputFormat: 'Line 1: string s (may be empty).\nLine 2: string t (may be empty).',
    outputFormat: 'Print true if s is a subsequence of t, otherwise false (lowercase).',
    testCases: subsequencePairs.map(([s, t]) => make(`${s}\n${t}\n`, isSubsequence(s, t))),
    referenceSolution: `import sys
s=sys.stdin.readline().rstrip('\\n')
t=sys.stdin.readline().rstrip('\\n')
position=0
for char in t:
    if position<len(s) and char==s[position]: position+=1
print(str(position==len(s)).lower())
`,
  },
};

module.exports = { specifications };
