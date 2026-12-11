const cases = [];
const seen = new Set();
const add = (nums, target) => {
  const input = `${nums.length}\n${nums.join(' ')}\n${target}\n`;
  if (seen.has(input)) return;
  seen.add(input);
  cases.push({ input, expectedOutput: String(nums.indexOf(target)), isHidden: true });
};

for (const n of [1, 2, 3, 5, 7, 10, 50, 5000]) {
  const sorted = Array.from({ length: n }, (_, i) => i * 3 - n);
  for (const pivot of new Set([0, 1 % n, Math.floor(n / 2), n - 1])) {
    const rotated = [...sorted.slice(pivot), ...sorted.slice(0, pivot)];
    add(rotated, rotated[0]);
    add(rotated, rotated[Math.floor(n / 2)]);
    add(rotated, -10000);
  }
}

const referenceSolution = `import java.util.*;
public class Solution {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] a = new int[n];
    for (int i = 0; i < n; i++) a[i] = sc.nextInt();
    int target = sc.nextInt();
    int left = 0, right = n - 1;
    while (left <= right) {
      int mid = left + (right - left) / 2;
      if (a[mid] == target) { System.out.println(mid); return; }
      if (a[left] <= a[mid]) {
        if (a[left] <= target && target < a[mid]) right = mid - 1;
        else left = mid + 1;
      } else {
        if (a[mid] < target && target <= a[right]) left = mid + 1;
        else right = mid - 1;
      }
    }
    System.out.println(-1);
  }
}`;

module.exports = { cases, referenceSolution };
