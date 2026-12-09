import type { HashKey } from "@/lib/hashing";
import type { Guide } from "@/lib/guides/types";

export const HASHING_GUIDES: Record<HashKey, Guide> = {
  chaining: {
    summary:
      "Hash tables with separate chaining, visualized: watch key % m pick a bucket and collisions grow a chain. Why lookups are O(1) on average.",
    complexity: [
      { label: "Insert / find, average", value: "O(1)", note: "while the load factor stays small" },
      { label: "Worst case", value: "O(n)", note: "every key in one bucket" },
      { label: "Space", value: "O(n + m)", note: "n keys, m buckets" },
    ],
    whenToUse: [
      "Fast lookup, insert and delete by key: sets, maps, caches, counting.",
      "Java's HashMap and C++'s unordered_map both use chaining.",
    ],
    avoidWhen: [
      "You need keys in sorted order or range queries: use a balanced tree (TreeMap, std::map).",
      "You can't afford the rare O(n) worst case, for example with untrusted keys and a weak hash.",
    ],
    note: "Real tables grow and rehash once the load factor passes a limit (0.75 in Java's HashMap). This one keeps a fixed size so you can watch the chains.",
    interview: [
      {
        q: "What is a collision, and how do you handle it?",
        a: "Two keys that hash to the same bucket. Chaining keeps a list in each bucket. Open addressing, like linear probing, moves the key to another free slot.",
      },
      {
        q: "What is the load factor and why does it matter?",
        a: "Keys divided by buckets. It's the average chain length, so it decides lookup speed. Tables resize, usually doubling, when it passes a threshold.",
      },
      {
        q: "Why is a prime table size often recommended with key % m?",
        a: "Keys often share patterns, like all being even. A prime m has no common factor with those patterns, so the keys spread out more evenly.",
      },
    ],
  },
  "linear-probing": {
    summary:
      "Linear probing visualized: when a slot is taken, try the next one. See open addressing, clustering and why the load factor must stay low.",
    complexity: [
      { label: "Insert / find, average", value: "O(1)", note: "when the table is well under full" },
      { label: "Worst case", value: "O(m)", note: "scanning a long cluster" },
      { label: "Space", value: "O(m)", note: "keys live in the table itself" },
    ],
    whenToUse: [
      "Performance-sensitive tables: slots sit next to each other in memory, which is cache friendly.",
      "Python's dict and many fast C++ hash maps use open addressing.",
    ],
    avoidWhen: [
      "The table gets close to full: clusters grow and every probe gets slower.",
      "You delete a lot: a removed key needs a tombstone marker, or later searches stop too early.",
    ],
    interview: [
      {
        q: "What is primary clustering?",
        a: "Keys that collide fill neighbouring slots, forming a run. Any key hashing into that run lands at its end and makes it longer, so runs grow faster and faster.",
      },
      {
        q: "Why can't you simply empty a slot when deleting?",
        a: "A search stops at the first empty slot. Emptying a slot in the middle of a run would hide the keys after it, so you mark it deleted instead.",
      },
      {
        q: "How do quadratic probing and double hashing differ?",
        a: "Quadratic probing tries i + 1², i + 2², and so on. Double hashing uses a second hash to choose the step size. Both spread keys out and reduce clustering.",
      },
    ],
  },
  "two-sum": {
    summary:
      "Two Sum solved with a hash map, visualized: one pass, looking up target minus each value. O(n) time on an unsorted array, the classic first interview question.",
    complexity: [
      { label: "Time", value: "O(n)", note: "one O(1) lookup per value" },
      { label: "Space", value: "O(n)", note: "the map of values seen" },
      { label: "Brute force", value: "O(n²)", note: "checking every pair" },
    ],
    whenToUse: [
      "Finding a pair with a given sum or difference in an unsorted array.",
      "Any time you'd search for a partner of the current value: store what you've seen in a map.",
    ],
    avoidWhen: [
      "The array is already sorted and memory is tight: two pointers do it in O(1) extra space.",
    ],
    interview: [
      {
        q: "Why check the map before adding the current value?",
        a: "So a value can't pair with itself. With target 10 and a single 5, adding 5 first would find 5 in the map and wrongly return the same index twice.",
      },
      {
        q: "Hash map or two pointers: which would you choose?",
        a: "Hash map for unsorted input when you need original indices: O(n) time, O(n) space. Two pointers if it's sorted: O(n) time, O(1) space.",
      },
      {
        q: "How would you count all pairs that add up to the target?",
        a: "Keep counts instead of indices. For each value, add count[target - value] to the answer, then increase count[value].",
      },
    ],
  },
  frequency: {
    summary:
      "Count frequencies with a hash map, visualized, and find the most frequent element in one pass. The counting pattern behind anagrams and top k questions.",
    complexity: [
      { label: "Time", value: "O(n)" },
      { label: "Space", value: "O(k)", note: "k distinct values" },
      { label: "Sorting instead", value: "O(n log n)" },
    ],
    whenToUse: [
      "Counting anything: characters for anagrams, votes, words, duplicates.",
      "First step of top k frequent elements, first unique character and majority element.",
    ],
    avoidWhen: [
      "Values come from a small fixed range, like a to z: a plain array of 26 counts is faster and simpler.",
    ],
    interview: [
      {
        q: "How do you check if two strings are anagrams?",
        a: "Count each letter in the first string, subtract counts for the second, and check that every count ends at zero. That's O(n) time.",
      },
      {
        q: "How would you find the top k most frequent elements?",
        a: "Count with a map, then either keep a min-heap of size k (O(n log k)) or put values into buckets by count and read from the highest bucket (O(n)).",
      },
      {
        q: "Can you find a majority element without extra space?",
        a: "Yes, with Boyer-Moore voting: keep a candidate and a counter, add 1 for a match and subtract 1 otherwise. A value appearing more than n/2 times survives.",
      },
    ],
  },
};
