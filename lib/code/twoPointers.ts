import type { TpKey } from "@/lib/twoPointers";
import type { CodeSet } from "@/lib/code/types";

export const TWO_POINTERS_CODE: Record<TpKey, CodeSet> = {
  "pair-sum": {
    cpp: `
0|vector<int> pairSum(const vector<int>& a, int target) {
1|  int left = 0, right = a.size() - 1;
2|  while (left < right) {
3|    int sum = a[left] + a[right];
4|    if (sum == target) return {left, right};
5|    if (sum < target) left++;
6|    else right--;
 |  }
7|  return {};
 |}`,
    java: `
0|static int[] pairSum(int[] a, int target) {
1|  int left = 0, right = a.length - 1;
2|  while (left < right) {
3|    int sum = a[left] + a[right];
4|    if (sum == target) return new int[] {left, right};
5|    if (sum < target) left++;
6|    else right--;
 |  }
7|  return new int[0];
 |}`,
    python: `
0|def pair_sum(a, target):
1|    left, right = 0, len(a) - 1
2|    while left < right:
3|        total = a[left] + a[right]
4|        if total == target:
4|            return left, right
5|        if total < target:
5|            left += 1
6|        else:
6|            right -= 1
7|    return None`,
  },
  "remove-duplicates": {
    cpp: `
0|int removeDuplicates(vector<int>& a) {
1|  int slow = 0;
2|  for (int fast = 1; fast < a.size(); fast++) {
3|    if (a[fast] != a[slow]) {
4|      slow++;
5|      a[slow] = a[fast];
 |    }
 |  }
6|  return slow + 1;
 |}`,
    java: `
0|static int removeDuplicates(int[] a) {
1|  int slow = 0;
2|  for (int fast = 1; fast < a.length; fast++) {
3|    if (a[fast] != a[slow]) {
4|      slow++;
5|      a[slow] = a[fast];
 |    }
 |  }
6|  return slow + 1;
 |}`,
    python: `
0|def remove_duplicates(a):
1|    slow = 0
2|    for fast in range(1, len(a)):
3|        if a[fast] != a[slow]:
4|            slow += 1
5|            a[slow] = a[fast]
6|    return slow + 1`,
  },
  "max-sum-window": {
    cpp: `
0|int maxSum(const vector<int>& a, int k) {
1|  int sum = 0;
1|  for (int i = 0; i < k; i++) sum += a[i];
2|  int best = sum;
3|  for (int right = k; right < a.size(); right++) {
4|    sum += a[right] - a[right - k];
5|    best = max(best, sum);
 |  }
6|  return best;
 |}`,
    java: `
0|static int maxSum(int[] a, int k) {
1|  int sum = 0;
1|  for (int i = 0; i < k; i++) sum += a[i];
2|  int best = sum;
3|  for (int right = k; right < a.length; right++) {
4|    sum += a[right] - a[right - k];
5|    best = Math.max(best, sum);
 |  }
6|  return best;
 |}`,
    python: `
0|def max_sum(a, k):
1|    total = sum(a[:k])
2|    best = total
3|    for right in range(k, len(a)):
4|        total += a[right] - a[right - k]
5|        best = max(best, total)
6|    return best`,
  },
  "min-window": {
    cpp: `
0|int minWindow(const vector<int>& a, int target) {
1|  int left = 0, sum = 0, best = INT_MAX;
2|  for (int right = 0; right < a.size(); right++) {
3|    sum += a[right];
4|    while (sum >= target) {
5|      best = min(best, right - left + 1);
6|      sum -= a[left];
6|      left++;
 |    }
 |  }
7|  return best == INT_MAX ? 0 : best;
 |}`,
    java: `
0|static int minWindow(int[] a, int target) {
1|  int left = 0, sum = 0, best = Integer.MAX_VALUE;
2|  for (int right = 0; right < a.length; right++) {
3|    sum += a[right];
4|    while (sum >= target) {
5|      best = Math.min(best, right - left + 1);
6|      sum -= a[left];
6|      left++;
 |    }
 |  }
7|  return best == Integer.MAX_VALUE ? 0 : best;
 |}`,
    python: `
0|def min_window(a, target):
1|    left, total, best = 0, 0, float("inf")
2|    for right in range(len(a)):
3|        total += a[right]
4|        while total >= target:
5|            best = min(best, right - left + 1)
6|            total -= a[left]
6|            left += 1
7|    return 0 if best == float("inf") else best`,
  },
  "longest-unique": {
    cpp: `
0|int longestUnique(const string& s) {
1|  unordered_set<char> seen;
1|  int left = 0, best = 0;
2|  for (int right = 0; right < s.size(); right++) {
3|    while (seen.count(s[right])) {
4|      seen.erase(s[left]);
4|      left++;
 |    }
5|    seen.insert(s[right]);
6|    best = max(best, right - left + 1);
 |  }
7|  return best;
 |}`,
    java: `
0|static int longestUnique(String s) {
1|  Set<Character> seen = new HashSet<>();
1|  int left = 0, best = 0;
2|  for (int right = 0; right < s.length(); right++) {
3|    while (seen.contains(s.charAt(right))) {
4|      seen.remove(s.charAt(left));
4|      left++;
 |    }
5|    seen.add(s.charAt(right));
6|    best = Math.max(best, right - left + 1);
 |  }
7|  return best;
 |}`,
    python: `
0|def longest_unique(s):
1|    seen = set()
1|    left = best = 0
2|    for right, ch in enumerate(s):
3|        while ch in seen:
4|            seen.remove(s[left])
4|            left += 1
5|        seen.add(ch)
6|        best = max(best, right - left + 1)
7|    return best`,
  },
};
