const words = ['a', 'Hello', 'Hello World', 'one two three', '  leading', 'trailing  ',
  '  both sides  ', 'a b', 'a   b', 'x'.repeat(10000), 'a '.repeat(1000) + 'z',
  'UPPER lower', 'luffy is still joyboy', '   fly me   to   the moon  '];
const titles = ['A', 'B', 'Z', 'AA', 'AB', 'AZ', 'BA', 'ZZ', 'AAA', 'ABC',
  'ZY', 'FXSHRXW', 'FXSHRXV', 'ZZZ', 'AAAA', 'XFD', 'AZZ'];
const columnNumber = (title) => [...title].reduce((value, char) => value * 26 + char.charCodeAt(0) - 64, 0);

const specifications = {
  'Length of Last Word': {
    description: 'Given one line of text containing English letters and spaces, print the length of its last word. A word is a maximal sequence of non-space characters. Ignore trailing spaces.',
    inputFormat: 'Read one full line of text s, including any leading or trailing spaces.',
    outputFormat: 'Print the number of letters in the last word.',
    testCases: words.map((s) => ({ input: `${s}\n`, expectedOutput: String(s.trimEnd().split(' ').at(-1).length), isHidden: true })),
    referenceSolution: `import sys
s=sys.stdin.readline().rstrip('\\n')
print(len(s.split()[-1]))
`,
  },
  'Excel Sheet Column Number': {
    description: 'Convert an Excel column title to its 1-based column number. A is 1, Z is 26, AA is 27, and each additional letter acts as a base-26 digit.',
    inputFormat: 'Read one uppercase column title without quotes.',
    outputFormat: 'Print its 1-based column number as one integer.',
    testCases: titles.map((s) => ({ input: `${s}\n`, expectedOutput: String(columnNumber(s)), isHidden: true })),
    referenceSolution: `title=input().strip()
value=0
for char in title: value=value*26+ord(char)-64
print(value)
`,
  },
};

module.exports = { specifications };
