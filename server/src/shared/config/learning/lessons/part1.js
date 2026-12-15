// Original lessons (Foundation). Each example is executed in Python, Java and C++ and must print `expect`.
const R = String.raw;
module.exports = [
{ topicId: 'programming-basics',
  summary: 'A program is a list of precise instructions the computer runs from top to bottom. You will learn to run code, print results and read basic syntax.',
  sections: [
    { heading: 'How a program runs', body: 'The computer executes statements one after another in order. A statement does one small job. If a statement is wrong the program stops with an error, so small steps and careful reading matter.' },
    { heading: 'Printing', body: 'Printing sends text to the screen. It is the first tool for checking what your program is doing. Text inside quotes is printed exactly as written.' },
    { heading: 'Syntax', body: 'Every language has fixed grammar: brackets must match, statements end the way the language requires (a semicolon in Java and C++, a new line in Python), and names are case sensitive.' } ],
  mistakes: ['Forgetting a semicolon in Java or C++.', 'Mismatched quotes or brackets.', 'Mixing up upper and lower case in names.'],
  example: { title: 'Print two lines', expect: 'Hello, BinariKode\nStep 2 done',
    py: R`print("Hello, BinariKode")
print("Step 2 done")`,
    java: R`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, BinariKode");
        System.out.println("Step 2 done");
    }
}`,
    cpp: R`#include <iostream>
int main() {
    std::cout << "Hello, BinariKode\n";
    std::cout << "Step 2 done\n";
    return 0;
}` } },
{ topicId: 'variables',
  summary: 'A variable is a named box that stores a value. Each value has a data type that decides what you can do with it.',
  sections: [
    { heading: 'Types', body: 'Integers hold whole numbers, floating point types hold decimals, characters hold one symbol, booleans hold true or false, and strings hold text. Choose the type that matches the data.' },
    { heading: 'Assignment and conversion', body: 'Assignment copies a value into a variable. Converting between types may lose information: turning 3.9 into an integer gives 3, not 4.' },
    { heading: 'Swapping', body: 'To swap two variables you need a third temporary variable (or a language feature that does it), otherwise one value is overwritten before it is saved.' } ],
  mistakes: ['Assuming integer division keeps decimals.', 'Overwriting a value before saving it while swapping.', 'Using a variable before giving it a value.'],
  example: { title: 'Swap and convert', expect: 'a=9 b=4\n3',
    py: R`a, b = 4, 9
t = a
a = b
b = t
print(f"a={a} b={b}")
print(int(3.9))`,
    java: R`public class Main {
    public static void main(String[] args) {
        int a = 4, b = 9;
        int t = a; a = b; b = t;
        System.out.println("a=" + a + " b=" + b);
        System.out.println((int) 3.9);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int a = 4, b = 9;
    int t = a; a = b; b = t;
    std::cout << "a=" << a << " b=" << b << "\n";
    std::cout << (int)3.9 << "\n";
}` } },
{ topicId: 'input-output',
  summary: 'Programs read data from standard input and print results to standard output. Judges compare your output exactly, so format matters.',
  sections: [
    { heading: 'Reading', body: 'Read values separated by spaces or lines exactly as the problem describes. Read a whole line when the input contains spaces.' },
    { heading: 'Formatting', body: 'Print exactly what is asked: the right number of decimals, one value per line or space separated. Extra text such as "Answer:" makes the output wrong.' } ],
  mistakes: ['Printing prompts such as "Enter a number".', 'Wrong number of decimal places.', 'Reading the wrong number of values.'],
  example: { title: 'Sum of two numbers with two decimals', stdin: '3 4', expect: '7\n3.50',
    py: R`a, b = map(int, input().split())
print(a + b)
print(f"{a / 2 + 2:.2f}")`,
    java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();
        System.out.println(a + b);
        System.out.println(String.format("%.2f", a / 2.0 + 2));
    }
}`,
    cpp: R`#include <iostream>
#include <cstdio>
int main() {
    int a, b;
    std::cin >> a >> b;
    std::cout << a + b << "\n";
    printf("%.2f\n", a / 2.0 + 2);
}` } },
{ topicId: 'operators',
  summary: 'Operators combine values: arithmetic, comparison and logical operators, plus modulo which gives remainders.',
  sections: [
    { heading: 'Arithmetic and modulo', body: 'Use + - * / for arithmetic. The modulo operator % gives the remainder, which is the key tool for even/odd checks, digits and cycles.' },
    { heading: 'Comparison and logic', body: 'Comparisons produce true or false. Combine them with and, or, not. Precedence decides the order: multiplication before addition, and comparison before logical operators. Use brackets when unsure.' } ],
  mistakes: ['Using = instead of == to compare.', 'Forgetting that / on integers truncates in Java and C++.', 'Ignoring precedence.'],
  example: { title: 'Remainder and precedence', expect: '2\n14\ntrue',
    py: R`print(17 % 5)
print(2 + 3 * 4)
print(str(7 > 3 and 4 % 2 == 0).lower())`,
    java: R`public class Main {
    public static void main(String[] args) {
        System.out.println(17 % 5);
        System.out.println(2 + 3 * 4);
        System.out.println(7 > 3 && 4 % 2 == 0);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    std::cout << 17 % 5 << "\n";
    std::cout << 2 + 3 * 4 << "\n";
    std::cout << std::boolalpha << (7 > 3 && 4 % 2 == 0) << "\n";
}` } },
{ topicId: 'conditions',
  summary: 'Conditions let a program choose between paths using if, else if and else.',
  sections: [
    { heading: 'If and else', body: 'A condition is evaluated to true or false and only the matching block runs. Order matters when several conditions can be true: the first true one wins in an if-else chain.' },
    { heading: 'Nesting and multiway choice', body: 'Nest conditions only when the inner test depends on the outer one. For several mutually exclusive cases use else-if chains and always finish with a sensible else.' } ],
  mistakes: ['Putting the broad condition first so narrower cases never run.', 'Missing the else case.', 'Off-by-one boundaries such as > instead of >=.'],
  example: { title: 'Grade bands', expect: 'B',
    py: R`marks = 82
if marks >= 90:
    print("A")
elif marks >= 75:
    print("B")
else:
    print("C")`,
    java: R`public class Main {
    public static void main(String[] args) {
        int marks = 82;
        if (marks >= 90) System.out.println("A");
        else if (marks >= 75) System.out.println("B");
        else System.out.println("C");
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int marks = 82;
    if (marks >= 90) std::cout << "A\n";
    else if (marks >= 75) std::cout << "B\n";
    else std::cout << "C\n";
}` } },
{ topicId: 'loops',
  summary: 'Loops repeat work. Use them to accumulate totals, process digits and generate sequences.',
  sections: [
    { heading: 'For and while', body: 'Use a for loop when you know how many times to repeat and a while loop when you repeat until a condition changes. Every loop needs a start, a stop condition and a step that moves toward stopping.' },
    { heading: 'Accumulation and digits', body: 'Keep a running total in a variable defined before the loop. To process digits repeatedly take n % 10 for the last digit, then n / 10 to remove it.' } ],
  mistakes: ['Infinite loops from a missing update.', 'Starting the accumulator inside the loop.', 'Off-by-one in the range.'],
  example: { title: 'Digit sum', expect: '15',
    py: R`n = 12345
total = 0
while n > 0:
    total += n % 10
    n //= 10
print(total)`,
    java: R`public class Main {
    public static void main(String[] args) {
        int n = 12345, total = 0;
        while (n > 0) { total += n % 10; n /= 10; }
        System.out.println(total);
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int n = 12345, total = 0;
    while (n > 0) { total += n % 10; n /= 10; }
    std::cout << total << "\n";
}` } },
{ topicId: 'patterns',
  summary: 'Pattern problems train nested loops: the outer loop controls rows, the inner loop controls what each row prints.',
  sections: [
    { heading: 'Rows and columns', body: 'Decide how many rows there are, then express how many symbols or which symbols each row needs in terms of the row number. Draw small cases on paper first.' },
    { heading: 'Hollow and character patterns', body: 'Hollow shapes print symbols only on borders and spaces elsewhere. Character patterns use the row or column index to pick a letter.' } ],
  mistakes: ['Mixing up the row and column variables.', 'Printing a newline in the wrong loop.', 'Off-by-one in row counts.'],
  example: { title: 'Right triangle', expect: '*\n**\n***\n****',
    py: R`n = 4
for i in range(1, n + 1):
    print("*" * i)`,
    java: R`public class Main {
    public static void main(String[] args) {
        int n = 4;
        for (int i = 1; i <= n; i++) {
            StringBuilder sb = new StringBuilder();
            for (int j = 0; j < i; j++) sb.append('*');
            System.out.println(sb);
        }
    }
}`,
    cpp: R`#include <iostream>
int main() {
    int n = 4;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < i; j++) std::cout << '*';
        std::cout << "\n";
    }
}` } },
{ topicId: 'functions',
  summary: 'Functions package a task behind a name. They take parameters, return a result and keep code organised.',
  sections: [
    { heading: 'Parameters and return values', body: 'Parameters are the inputs a function needs; the return value is its answer. A function should do one clear job and return rather than print when others may reuse the result.' },
    { heading: 'Decomposition and scope', body: 'Break big problems into small functions. Variables created inside a function exist only there, so pass in what you need and return what you produce.' } ],
  mistakes: ['Printing inside a function that should return.', 'Using a variable outside its scope.', 'Forgetting to return a value on every path.'],
  example: { title: 'Maximum of three', expect: '9',
    py: R`def max3(a, b, c):
    return max(a, max(b, c))

print(max3(4, 9, 2))`,
    java: R`public class Main {
    static int max3(int a, int b, int c) { return Math.max(a, Math.max(b, c)); }
    public static void main(String[] args) {
        System.out.println(max3(4, 9, 2));
    }
}`,
    cpp: R`#include <iostream>
#include <algorithm>
int max3(int a, int b, int c) { return std::max(a, std::max(b, c)); }
int main() {
    std::cout << max3(4, 9, 2) << "\n";
}` } },
];
