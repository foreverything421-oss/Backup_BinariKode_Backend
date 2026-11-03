/**
 * Monaco editor configuration defaults and templates.
 */

export const SUPPORTED_LANGUAGES = [
  { id: 'java', label: 'Java (OpenJDK 21)', monacoId: 'java' },
  { id: 'python', label: 'Python 3.12', monacoId: 'python' },
  { id: 'cpp', label: 'C++ (GCC 14)', monacoId: 'cpp' },
];

export const DEFAULT_STARTER_CODE = {
  java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write your solution here
    }
}`,
  python: `# Write your solution here
import sys

def main():
    pass

if __name__ == "__main__":
    main()`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}`,
};

export const DEFAULT_EDITOR_OPTIONS = {
  fontSize: 14,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  wordWrap: 'on',
  automaticLayout: true,
  padding: { top: 12 },
  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  fontLigatures: true,
  tabSize: 4,
};
