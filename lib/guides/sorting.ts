import type { AlgoKey } from "@/lib/sorting";
import type { Guide } from "@/lib/guides/types";

export const SORTING_GUIDES: Record<AlgoKey, Guide> = {
  bubble: {
    summary:
      "Watch Bubble Sort swap neighbours until the largest values bubble to the end. O(n²) time, O(1) space, stable, with code in C++, Java and Python.",
    complexity: [
      { label: "Best", value: "O(n²)", note: "as shown here; O(n) with an early-exit check" },
      { label: "Average", value: "O(n²)" },
      { label: "Worst", value: "O(n²)", note: "reverse-sorted input" },
      { label: "Space", value: "O(1)", note: "sorts in place" },
    ],
    whenToUse: [
      "Learning how sorting works: it's the easiest sort to trace by hand.",
      "Tiny arrays where simplicity matters more than speed.",
    ],
    avoidWhen: [
      "Anything beyond a few dozen elements; insertion sort is faster for small inputs.",
    ],
    note: "This visualizer always runs every pass. Real implementations usually stop early once a pass makes no swaps.",
    interview: [
      {
        q: "How do you make bubble sort finish in O(n) on an already sorted array?",
        a: "Track whether a pass made any swap. If a full pass makes none, the array is sorted and you can stop immediately.",
      },
      {
        q: "What do you know after k passes?",
        a: "The k largest values are in their final positions at the end of the array, which is why each pass can stop one element earlier.",
      },
      {
        q: "Why is bubble sort stable?",
        a: "It only swaps neighbours when the left one is strictly greater, so two equal values never jump past each other.",
      },
    ],
  },

  selection: {
    summary:
      "Selection Sort visualized: find the smallest remaining value and swap it to the front, again and again. Always O(n²), but at most n − 1 swaps.",
    complexity: [
      { label: "Best", value: "O(n²)", note: "it scans everything, even if sorted" },
      { label: "Average", value: "O(n²)" },
      { label: "Worst", value: "O(n²)" },
      { label: "Swaps", value: "O(n)", note: "at most n − 1" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "Writes are expensive (for example flash memory): it makes the fewest swaps of the simple sorts.",
      "Tiny arrays and teaching.",
    ],
    avoidWhen: [
      "You need a stable sort.",
      "Large inputs, or input that's already nearly sorted (it gains nothing from that).",
    ],
    interview: [
      {
        q: "Why isn't selection sort stable?",
        a: "The long-distance swap can jump a value over an equal one. In [4a, 4b, 1], swapping 1 to the front gives [1, 4b, 4a], so the two 4s change order.",
      },
      {
        q: "How many swaps does it make?",
        a: "At most n − 1, one per pass. That's why it's used when writing to memory is costly, even though comparisons are always O(n²).",
      },
      {
        q: "Is its best case better than its worst case?",
        a: "No. Every pass scans the whole unsorted part to find the minimum, so it does about n²/2 comparisons whatever the input.",
      },
    ],
  },

  insertion: {
    summary:
      "Insertion Sort visualized: grow a sorted prefix by sliding each new value into place. O(n) on nearly sorted data, O(n²) worst case, stable.",
    complexity: [
      { label: "Best", value: "O(n)", note: "already sorted" },
      { label: "Average", value: "O(n²)" },
      { label: "Worst", value: "O(n²)", note: "reverse-sorted input" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "Small arrays (about 16–32 elements): Timsort and introsort switch to it for small pieces.",
      "Nearly sorted data, where it runs in close to linear time.",
      "Data that arrives one item at a time and must stay sorted (it's an online algorithm).",
    ],
    avoidWhen: ["Large, randomly ordered arrays."],
    interview: [
      {
        q: "Why do library sorts switch to insertion sort for small subarrays?",
        a: "For tiny n its low overhead and cache-friendly access beat the asymptotically faster sorts. Timsort and introsort both rely on this.",
      },
      {
        q: "What is its running time in terms of inversions?",
        a: "O(n + inversions). Each shift fixes exactly one out-of-order pair, so an array with few inversions sorts almost in linear time.",
      },
      {
        q: "Does using binary search to find the insert position make it O(n log n)?",
        a: "No. It cuts comparisons to O(n log n), but shifting the elements is still O(n²) moves in the worst case.",
      },
    ],
  },

  merge: {
    summary:
      "Merge Sort visualized as a recursion tree: split the array in half, sort each half, then merge. Guaranteed O(n log n), stable, O(n) extra space.",
    complexity: [
      { label: "Best", value: "O(n log n)" },
      { label: "Average", value: "O(n log n)" },
      { label: "Worst", value: "O(n log n)", note: "no bad inputs" },
      { label: "Space", value: "O(n)", note: "for the merge buffer" },
    ],
    whenToUse: [
      "You need a guaranteed O(n log n) worst case.",
      "Stability matters, such as sorting records by one field while keeping an earlier order.",
      "Sorting linked lists, or data too big for memory (external sorting).",
    ],
    avoidWhen: ["Memory is tight and you're sorting an array: it needs O(n) extra space."],
    interview: [
      {
        q: "What's the recurrence, and how does it solve to O(n log n)?",
        a: "T(n) = 2T(n/2) + O(n). There are log n levels of splitting, and merging does O(n) work per level.",
      },
      {
        q: "How do you count inversions in an array?",
        a: "Modify the merge step: whenever you take an element from the right half, every element still left in the left half forms an inversion with it. Add that count. Total time stays O(n log n).",
      },
      {
        q: "Why is merge sort the usual choice for linked lists?",
        a: "Merging two lists only relinks nodes, so it needs no extra array and no random access. Quick sort and heap sort rely on indexing.",
      },
    ],
  },

  quick: {
    summary:
      "Quick Sort visualized: pick a pivot, partition around it, recurse on each side. O(n log n) on average, O(n²) worst case, sorts in place.",
    complexity: [
      { label: "Best", value: "O(n log n)", note: "pivot splits evenly" },
      { label: "Average", value: "O(n log n)" },
      { label: "Worst", value: "O(n²)", note: "pivot always the min or max" },
      { label: "Space", value: "O(log n)", note: "recursion; O(n) in the worst case" },
    ],
    whenToUse: [
      "General-purpose sorting of arrays in memory: it's usually the fastest in practice.",
      "When you can't afford merge sort's extra O(n) memory.",
    ],
    avoidWhen: [
      "You need a stable sort.",
      "Adversarial or already-sorted input with a naive pivot choice, unless you randomise the pivot.",
    ],
    note: "This visualizer uses the last element as the pivot (Lomuto partition), so an already-sorted array shows the O(n²) worst case.",
    interview: [
      {
        q: "How do you avoid the O(n²) worst case?",
        a: "Choose the pivot randomly or as the median of three. Introsort (behind C++ std::sort) also switches to heap sort if recursion gets too deep.",
      },
      {
        q: "Why is it usually faster than merge sort, despite the same average complexity?",
        a: "It works in place with sequential memory access, so it has small constant factors and uses the cache well.",
      },
      {
        q: "How do you find the k-th smallest element in O(n) average time?",
        a: "Quickselect: partition once, then recurse only into the side that contains position k, ignoring the other side.",
      },
      {
        q: "What if the array has many duplicate values?",
        a: "Use three-way partitioning (Dutch national flag) into <, = and > pivot, so runs of equal values aren't re-sorted.",
      },
    ],
  },

  heap: {
    summary:
      "Heap Sort visualized: build a max-heap, then repeatedly move the root to the end and sift down. O(n log n) worst case, O(1) extra space, not stable.",
    complexity: [
      { label: "Best", value: "O(n log n)" },
      { label: "Average", value: "O(n log n)" },
      { label: "Worst", value: "O(n log n)" },
      { label: "Build heap", value: "O(n)" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "You need a worst-case O(n log n) guarantee with no extra memory.",
      "As a fallback inside introsort when quick sort recurses too deep.",
    ],
    avoidWhen: [
      "You need stability.",
      "Raw speed matters: it jumps around the array, so it's slower than quick sort in practice.",
    ],
    interview: [
      {
        q: "Why is building a heap O(n) and not O(n log n)?",
        a: "Most nodes are near the bottom and sift down only a few levels. Summing the heights over all nodes gives O(n).",
      },
      {
        q: "How do you find the k largest elements of a large stream?",
        a: "Keep a min-heap of size k. Push each element and pop the smallest whenever the heap grows past k. That's O(n log k) time and O(k) memory.",
      },
      {
        q: "Why is heap sort slower than quick sort when both are O(n log n)?",
        a: "Sift-down compares parents with children far apart in the array, which gives poor cache locality and more comparisons.",
      },
    ],
  },

  shell: {
    summary:
      "Shell Sort visualized: insertion sort over shrinking gaps, so values can travel far in one move. In place, not stable, far quicker than plain O(n²) sorts.",
    complexity: [
      { label: "Best", value: "O(n log n)" },
      { label: "Average", value: "gap-dependent", note: "around O(n^1.25) to O(n^1.5) in practice" },
      { label: "Worst", value: "O(n²)", note: "with the n/2, n/4, … gaps used here" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "Medium-sized arrays in memory-constrained or embedded code: it's short, in place and reasonably fast.",
    ],
    avoidWhen: ["You need stability or a guaranteed O(n log n) bound."],
    note: "This visualizer uses Shell's original gaps (n/2, n/4, …, 1). Better gap sequences improve the worst case.",
    interview: [
      {
        q: "Why is it faster than insertion sort?",
        a: "Large gaps move out-of-place values close to their final spot in a few hops, so the final gap-1 pass (plain insertion sort) has little left to do.",
      },
      {
        q: "Why isn't it stable?",
        a: "Values are compared and moved across gaps, so two equal values in different gap groups can swap order.",
      },
      {
        q: "Does the gap sequence matter?",
        a: "A lot. Halving gaps is O(n²) worst case; Knuth's 1, 4, 13, 40, … gives O(n^1.5); Ciura's sequence is among the fastest in practice.",
      },
    ],
  },

  counting: {
    summary:
      "Counting Sort visualized: count how often each value appears, then write the values back in order. O(n + k) time for small integer ranges, stable.",
    complexity: [
      { label: "Best", value: "O(n + k)", note: "k = range of values" },
      { label: "Average", value: "O(n + k)" },
      { label: "Worst", value: "O(n + k)" },
      { label: "Space", value: "O(k)", note: "plus O(n) for a stable output array" },
    ],
    whenToUse: [
      "Integers from a small known range: exam marks, ages, bytes (0–255).",
      "As the per-digit pass inside radix sort.",
    ],
    avoidWhen: [
      "The range k is much bigger than n: five numbers up to 10⁹ would need a billion counters.",
      "Keys that aren't small integers.",
    ],
    interview: [
      {
        q: "How can it beat the O(n log n) lower bound for sorting?",
        a: "That bound applies only to comparison sorts. Counting sort never compares two elements; it uses each value as an array index.",
      },
      {
        q: "How do you make counting sort stable?",
        a: "Turn the counts into running totals (each value's end position), then place elements while walking the input from right to left.",
      },
      {
        q: "When is it a bad idea?",
        a: "When values span a huge range compared with how many there are. Memory and time grow with the range, not just the input size.",
      },
    ],
  },

  radix: {
    summary:
      "Radix Sort visualized: sort the numbers digit by digit, least significant first, using a stable pass each time. O(d · (n + b)) time, no comparisons.",
    complexity: [
      { label: "Best", value: "O(d · (n + b))", note: "d digits, base b" },
      { label: "Average", value: "O(d · (n + b))" },
      { label: "Worst", value: "O(d · (n + b))" },
      { label: "Space", value: "O(n + b)" },
    ],
    whenToUse: [
      "Lots of fixed-width integer keys: IDs, phone numbers, IP addresses.",
      "Strings of equal length.",
    ],
    avoidWhen: [
      "Small inputs, where a simple comparison sort is faster.",
      "Floating-point or variable-length keys, unless you handle them carefully.",
    ],
    interview: [
      {
        q: "Why must each digit pass be stable?",
        a: "So the order from earlier, less significant digits survives when later digits are equal. An unstable pass would scramble that work.",
      },
      {
        q: "What's the difference between LSD and MSD radix sort?",
        a: "LSD starts from the last digit and needs keys of equal length. MSD starts from the first digit and recurses into buckets, like a bucket sort, which suits strings.",
      },
      {
        q: "How do you handle negative numbers?",
        a: "Add an offset (minus the minimum value) so every key is non-negative, sort, then subtract the offset back.",
      },
    ],
  },

  bucket: {
    summary:
      "Bucket Sort visualized: scatter values into range buckets, sort each bucket, then gather them in order. O(n + k) on evenly spread data, O(n²) worst.",
    complexity: [
      { label: "Best", value: "O(n + k)", note: "k = number of buckets" },
      { label: "Average", value: "O(n + k)", note: "for evenly spread values" },
      { label: "Worst", value: "O(n²)", note: "everything lands in one bucket" },
      { label: "Space", value: "O(n + k)" },
    ],
    whenToUse: [
      "Values spread evenly over a known range, such as decimals in [0, 1).",
    ],
    avoidWhen: ["Skewed data that piles into a few buckets."],
    interview: [
      {
        q: "What causes the O(n²) worst case?",
        a: "Skewed data. If most values fall into one bucket, the inner sort (usually insertion sort) ends up sorting almost everything.",
      },
      {
        q: "Which sort runs inside each bucket?",
        a: "Usually insertion sort. Buckets are expected to be small, and insertion sort is fast and stable on small inputs.",
      },
      {
        q: "How is it different from counting sort?",
        a: "Counting sort has one slot per exact value. Bucket sort groups a range of values per bucket and still has to sort inside each one.",
      },
    ],
  },

  cocktail: {
    summary:
      "Cocktail Shaker Sort visualized: bubble sort that sweeps left-to-right, then right-to-left. Stable, in place, O(n²), but moves small values home faster.",
    complexity: [
      { label: "Best", value: "O(n)", note: "already sorted: one pass, no swaps" },
      { label: "Average", value: "O(n²)" },
      { label: "Worst", value: "O(n²)" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: [
      "Teaching how bubble sort can be improved.",
      "Nearly sorted data with a few small values stuck near the end.",
    ],
    avoidWhen: ["Real workloads: insertion sort is simpler and faster."],
    interview: [
      {
        q: "What problem with bubble sort does it fix?",
        a: "Turtles: small values near the end move only one place per bubble-sort pass, but the backward sweep carries them all the way to the front in one pass.",
      },
      {
        q: "Is it asymptotically faster than bubble sort?",
        a: "No, both are O(n²). It usually needs fewer passes, so it's faster by a constant factor.",
      },
    ],
  },

  gnome: {
    summary:
      "Gnome Sort visualized: step forward while values are in order, swap and step back when they aren't. One loop, stable, O(n) on sorted input, O(n²) worst.",
    complexity: [
      { label: "Best", value: "O(n)", note: "already sorted" },
      { label: "Average", value: "O(n²)" },
      { label: "Worst", value: "O(n²)" },
      { label: "Space", value: "O(1)" },
    ],
    whenToUse: ["Teaching: it shows insertion-sort behaviour with a single loop."],
    avoidWhen: ["Real workloads: use insertion sort, which does the same moves with less overhead."],
    interview: [
      {
        q: "How is gnome sort related to insertion sort?",
        a: "It makes the same moves, but walks a value back by swapping one place at a time with a single loop instead of a nested inner loop.",
      },
      {
        q: "Why is its best case O(n)?",
        a: "On sorted input every comparison succeeds, so the gnome just walks forward to the end without stepping back.",
      },
    ],
  },
};
