/**
 * Standard competitive programming starter code templates
 * Follows standard stdin / stdout conventions with main() entrypoint
 */
const getStarterTemplates = () => ({
  java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write your solution here
        
        scanner.close();
    }
}`,
  cpp: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    // Fast I/O
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Write your solution here

    return 0;
}`,
  python: `import sys

def main():
    # Read from standard input
    # Write your solution here
    pass

if __name__ == "__main__":
    main()`
});

module.exports = {
  getStarterTemplates,
};
