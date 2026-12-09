import type { TpKey } from "@/lib/twoPointers";
import type { Guide } from "@/lib/guides/types";

export const TWO_POINTER_GUIDES: Record<TpKey, Guide> = {
  "pair-sum": {
    summary:
      "Find two numbers that add up to a target in a sorted array with two pointers, visualized. One pass, O(n) time and O(1) space instead of checking every pair.",
    complexity: [
      { label: "Time", value: "O(n)", note: "each step moves one pointer inward" },
      { label: "Brute force", value: "O(n²)", note: "checking every pair" },
      { label: "Extra space", value: "O(1)" },
    ],
    whenToUse: [
      "The array is already sorted and you need a pair with a given sum or difference.",
      "3Sum and 4Sum: fix one value, then run this on the rest.",
    ],
    avoidWhen: [
      "The array isn't sorted and you need the original indices: a hash map does it in O(n) without sorting.",
    ],
    interview: [
      {
        q: "Why is it safe to move the left pointer when the sum is too small?",
        a: "a[left] plus the biggest value left, a[right], is still too small. So a[left] can't pair with anything, and dropping it loses no answer.",
      },
      {
        q: "What changes if the array isn't sorted?",
        a: "Either sort it first, which costs O(n log n) and loses the original indices, or use a hash map of values seen so far, which is O(n) time and O(n) space.",
      },
      {
        q: "How do you extend this to 3Sum?",
        a: "Sort, then for each index i run two pointers on the part after i looking for target - a[i]. That's O(n²), and skipping equal neighbours avoids duplicate triples.",
      },
    ],
  },
  "remove-duplicates": {
    summary:
      "Remove duplicates from a sorted array in place with slow and fast pointers, visualized step by step. O(n) time, O(1) extra space, no second array.",
    complexity: [
      { label: "Time", value: "O(n)", note: "fast reads each value once" },
      { label: "Extra space", value: "O(1)", note: "the array is fixed in place" },
    ],
    whenToUse: [
      "Compacting a sorted array in place, as in LeetCode 26.",
      "The same read and write pointer pattern: move zeroes to the end, remove a value, keep at most two copies.",
    ],
    avoidWhen: [
      "The array isn't sorted: equal values aren't next to each other, so use a hash set instead.",
    ],
    note: "Values after index k - 1 are left as they were. Only the first k slots matter.",
    interview: [
      {
        q: "Why does this need a sorted array?",
        a: "It only compares a value with the last unique one kept. That catches every repeat only if equal values sit next to each other, which sorting guarantees.",
      },
      {
        q: "What do slow and fast each mean?",
        a: "fast is the next value to read. slow is the last index of the cleaned part, so everything from 0 to slow has no repeats.",
      },
      {
        q: "How would you allow each value at most twice?",
        a: "Compare a[fast] with a[slow - 1] instead of a[slow]. If they differ, the value hasn't appeared twice yet, so keep it.",
      },
    ],
  },
  "max-sum-window": {
    summary:
      "Fixed-size sliding window, visualized: find the largest sum of k values in a row. Each slide adds one value and drops one, so it runs in O(n).",
    complexity: [
      { label: "Time", value: "O(n)", note: "two operations per slide" },
      { label: "Brute force", value: "O(n·k)", note: "re-adding every window" },
      { label: "Extra space", value: "O(1)" },
    ],
    whenToUse: [
      "Any question about every block of exactly k items in a row: sum, average, count of something.",
      "Moving averages over a stream of readings.",
    ],
    avoidWhen: [
      "The window size isn't fixed: use a growing and shrinking window instead.",
      "You need the max or min inside each window: that needs a deque, not a running sum.",
    ],
    interview: [
      {
        q: "Why is sliding faster than adding up each window again?",
        a: "Two neighbouring windows share k - 1 values. Adding the new value and subtracting the old one updates the sum in O(1) instead of O(k).",
      },
      {
        q: "How do you find the maximum value in every window of size k?",
        a: "Keep a deque of indices whose values are decreasing. Drop indices that fall out of the window from the front, and smaller values from the back. The front is the max, and it's O(n) overall.",
      },
      {
        q: "What if the values can be negative?",
        a: "This still works, because the window size is fixed. Negatives only break the variable-size window, where shrinking relies on sums only growing.",
      },
    ],
  },
  "min-window": {
    summary:
      "Variable-size sliding window, visualized: the shortest subarray with a sum of at least the target. Grow the right edge, shrink the left. O(n) time.",
    complexity: [
      { label: "Time", value: "O(n)", note: "each value enters once and leaves once" },
      { label: "Brute force", value: "O(n²)" },
      { label: "Extra space", value: "O(1)" },
    ],
    whenToUse: [
      "Shortest or longest stretch that meets a condition, when adding items only makes it more true.",
      "Minimum size subarray sum (LeetCode 209), and the same shape for strings.",
    ],
    avoidWhen: [
      "Values can be negative: shrinking might skip a better answer. Use prefix sums with a monotonic deque instead.",
    ],
    interview: [
      {
        q: "Why is this O(n) when there's a loop inside a loop?",
        a: "left only moves forward and never past the end. Across the whole run the inner loop moves it at most n times in total, so the work is about 2n steps.",
      },
      {
        q: "Why do the values need to be positive?",
        a: "With positives, dropping the left value always lowers the sum, so once the sum drops below target there's no point shrinking more. A negative value breaks that.",
      },
      {
        q: "How would you find the longest subarray with sum at most the target?",
        a: "Same window, opposite goal: grow right, and shrink left only while the sum is over the target. Record the length after each shrink.",
      },
    ],
  },
  "longest-unique": {
    summary:
      "Longest substring without repeating characters, visualized as a sliding window with a set. A top interview question, solved in O(n) time.",
    complexity: [
      { label: "Time", value: "O(n)", note: "each letter is added and removed at most once" },
      { label: "Space", value: "O(k)", note: "k is the number of different letters, at most 26 here" },
    ],
    whenToUse: [
      "Longest stretch with no repeats, or with at most k different items.",
      "Any string window question where you track what's inside with a set or map.",
    ],
    avoidWhen: [
      "The pieces don't have to be next to each other: that's a subsequence question, often solved with DP.",
    ],
    interview: [
      {
        q: "How can you skip the inner while loop?",
        a: "Store each letter's last index in a map. When a letter repeats, jump left straight to one past its last index, if that's ahead of left. Each step is then O(1).",
      },
      {
        q: "Why does left never need to move back?",
        a: "Any window starting further left would still contain the repeated letter, so it can't be valid. The answer can only start at left or after it.",
      },
      {
        q: "What's the difference between a substring and a subsequence?",
        a: "A substring is a run of letters next to each other. A subsequence keeps the order but can skip letters. This problem asks for a substring.",
      },
    ],
  },
};
