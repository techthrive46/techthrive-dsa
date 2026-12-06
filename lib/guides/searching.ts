import type { SearchAlgoKey } from "@/lib/searching";
import type { Guide } from "@/lib/guides/types";

export const SEARCHING_GUIDES: Record<SearchAlgoKey, Guide> = {
  linear: {
    summary:
      "Linear Search visualized: check each element from left to right until you find the target. O(n) time, O(1) space, and it works on unsorted data.",
    complexity: [
      { label: "Best", value: "O(1)", note: "target is first" },
      { label: "Average", value: "O(n)" },
      { label: "Worst", value: "O(n)", note: "target is last or missing" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "The data is unsorted and you only search once or twice.",
      "Small arrays, or linked lists where you can't jump to the middle.",
    ],
    avoidWhen: ["You search the same large dataset many times: sort it once and use binary search."],
    interview: [
      {
        q: "When is linear search a better choice than binary search?",
        a: "When the data is unsorted and you search only a few times. Sorting first costs O(n log n), more than a single O(n) scan.",
      },
      {
        q: "What is a sentinel linear search?",
        a: "Put the target at the end of the array so the loop is guaranteed to stop, removing the bounds check from every step. It's a small constant-factor speedup.",
      },
    ],
  },

  binary: {
    summary:
      "Binary Search visualized: halve a sorted array's search window each step until the target is found. O(log n) time, O(1) space, with code in 3 languages.",
    complexity: [
      { label: "Best", value: "O(1)", note: "target is in the middle" },
      { label: "Average", value: "O(log n)" },
      { label: "Worst", value: "O(log n)" },
      { label: "Space", value: "O(1)", note: "iterative; O(log n) if recursive" },
    ],
    whenToUse: [
      "Searching a sorted array.",
      "\"Binary search on the answer\": finding the smallest value that satisfies a yes/no condition that flips once, such as the minimum ship capacity to deliver in D days.",
    ],
    avoidWhen: ["The data isn't sorted, or it's a linked list without random access."],
    interview: [
      {
        q: "Why write mid = lo + (hi − lo) / 2 instead of (lo + hi) / 2?",
        a: "lo + hi can overflow a 32-bit integer on very large arrays. The subtraction form never exceeds hi.",
      },
      {
        q: "How do you find the first occurrence of a value that appears several times?",
        a: "When you find a match, record it and keep searching the left half (hi = mid − 1) instead of stopping.",
      },
      {
        q: "How do you search a sorted array that has been rotated?",
        a: "At each step one half is still sorted. Check whether the target lies within that half's range; if so search it, otherwise search the other half.",
      },
    ],
  },

  jump: {
    summary:
      "Jump Search visualized: leap ahead block by block, then scan the one block that can hold the target. Blocks of √n give O(√n) time on a sorted array.",
    complexity: [
      { label: "Best", value: "O(1)" },
      { label: "Average", value: "O(√n)" },
      { label: "Worst", value: "O(√n)" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "Sorted data where moving backwards is expensive: it steps back at most once.",
    ],
    avoidWhen: ["You have normal random access: binary search is faster."],
    interview: [
      {
        q: "Why is the block size √n?",
        a: "With block size m you make about n/m jumps plus up to m steps inside a block. That total is smallest when m = √n, giving about 2√n steps.",
      },
      {
        q: "Why would you pick it over binary search?",
        a: "It only ever moves backwards once, which helps on storage where seeking back is slow. Otherwise binary search wins.",
      },
    ],
  },

  interpolation: {
    summary:
      "Interpolation Search visualized: estimate where the target sits from its value, like opening a dictionary near the right letter. O(log log n) on even data.",
    complexity: [
      { label: "Best", value: "O(1)" },
      { label: "Average", value: "O(log log n)", note: "for evenly spread values" },
      { label: "Worst", value: "O(n)", note: "for skewed values" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: ["Large sorted arrays with evenly spread values, such as sequential IDs or timestamps."],
    avoidWhen: ["Unevenly distributed values: it can degrade to a linear scan."],
    interview: [
      {
        q: "What makes it degrade to O(n)?",
        a: "Skewed data with an outlier, such as [1, 2, 3, 4, 5, 1000000000] searching for 5. The estimate keeps landing at the low end and moves only one position each step.",
      },
      {
        q: "How do you compute the probe position?",
        a: "pos = lo + (target − a[lo]) · (hi − lo) / (a[hi] − a[lo]). Check for a[hi] == a[lo] first to avoid dividing by zero.",
      },
    ],
  },

  exponential: {
    summary:
      "Exponential Search visualized: double the bound (1, 2, 4, 8, …) until it passes the target, then binary search that range. O(log i) for a target at index i.",
    complexity: [
      { label: "Best", value: "O(1)" },
      { label: "Average", value: "O(log i)", note: "i = position of the target" },
      { label: "Worst", value: "O(log n)" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "Sorted lists of unknown or unbounded size.",
      "When the target is likely near the start.",
    ],
    avoidWhen: ["You know the size and the target could be anywhere: plain binary search is just as good."],
    interview: [
      {
        q: "How do you search a sorted array when you don't know its size?",
        a: "Double an index until a[i] ≥ target or you run past the end, then binary search between i/2 and i.",
      },
      {
        q: "Why is it O(log i) rather than O(log n)?",
        a: "Doubling passes the target in about log i steps, and the range left for binary search has about i elements.",
      },
    ],
  },

  ternary: {
    summary:
      "Ternary Search visualized: split the sorted window into thirds with two midpoints and keep one third. O(log n) time, O(1) space.",
    complexity: [
      { label: "Best", value: "O(1)" },
      { label: "Average", value: "O(log n)", note: "log₃ n steps, 2 comparisons each" },
      { label: "Worst", value: "O(log n)" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "Finding the maximum or minimum of a unimodal function (one that rises, then falls).",
    ],
    avoidWhen: ["Plain searching in a sorted array: binary search needs fewer comparisons."],
    interview: [
      {
        q: "Is ternary search faster than binary search on a sorted array?",
        a: "No. It takes log₃ n steps but up to 2 comparisons per step, about 1.26 · log₂ n comparisons in total, which is more than binary search.",
      },
      {
        q: "Where is ternary search actually useful?",
        a: "Finding the peak of a unimodal function: compare f(m1) and f(m2), and discard the third of the range that can't contain the peak.",
      },
    ],
  },
};
