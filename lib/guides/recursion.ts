import type { RecursionAlgoKey } from "@/lib/recursion";
import type { Guide } from "@/lib/guides/types";

export const RECURSION_GUIDES: Record<RecursionAlgoKey, Guide> = {
  factorial: {
    summary:
      "Recursive factorial visualized as a live call stack: n! = n × (n − 1)!, down to the base case and back up. O(n) time, O(n) stack space.",
    complexity: [
      { label: "Time", value: "O(n)", note: "n calls" },
      { label: "Space", value: "O(n)", note: "call stack; O(1) with a loop" },
    ],
    whenToUse: [
      "Learning the two parts of every recursion: a base case and a smaller recursive case.",
      "Counting arrangements: n! is the number of ways to order n items.",
    ],
    avoidWhen: ["Large n in production code: a loop avoids the stack, and the result overflows fast."],
    interview: [
      {
        q: "What happens if you forget the base case?",
        a: "The calls never stop. Each one adds a stack frame until the program crashes with a stack overflow.",
      },
      {
        q: "How big can n get before factorial overflows?",
        a: "13! is too big for a 32-bit int and 21! is too big for a 64-bit long. Use a big-integer type or compute the answer modulo a prime.",
      },
      {
        q: "Is this recursion tail-recursive?",
        a: "No, the multiplication happens after the recursive call returns. Passing an accumulator, fact(n, acc) → fact(n − 1, n · acc), makes it tail-recursive.",
      },
    ],
  },

  gcd: {
    summary:
      "Euclid's GCD visualized as a call stack: gcd(a, b) = gcd(b, a mod b) until b is 0. O(log min(a, b)) steps, one of the oldest algorithms known.",
    complexity: [
      { label: "Time", value: "O(log min(a, b))" },
      { label: "Space", value: "O(log min(a, b))", note: "recursive; O(1) with a loop" },
    ],
    whenToUse: [
      "Simplifying fractions.",
      "Computing the LCM, and modular inverses (with the extended version).",
    ],
    avoidWhen: ["Never really: it's the standard way to compute a GCD."],
    interview: [
      {
        q: "Why does gcd(a, b) = gcd(b, a mod b) hold?",
        a: "Any number that divides both a and b also divides a mod b, and the other way round. So the common divisors never change, and when b reaches 0 the answer is a.",
      },
      {
        q: "Which inputs make it take the most steps?",
        a: "Two consecutive Fibonacci numbers. Each step only moves them down one Fibonacci index (Lamé's theorem).",
      },
      {
        q: "How do you compute the LCM without overflow?",
        a: "lcm(a, b) = a / gcd(a, b) · b. Dividing before multiplying keeps the intermediate value small.",
      },
    ],
  },

  fibonacci: {
    summary:
      "Naive recursive Fibonacci visualized as a call tree: see why it repeats the same work and takes O(2ⁿ) time, and how memoization fixes it.",
    complexity: [
      { label: "Time", value: "O(2ⁿ)", note: "about 1.618ⁿ calls" },
      { label: "Space", value: "O(n)", note: "deepest call chain" },
      { label: "Memoized", value: "O(n)", note: "time and space" },
    ],
    whenToUse: [
      "Seeing overlapping subproblems, the idea behind dynamic programming.",
    ],
    avoidWhen: ["Computing Fibonacci numbers for real: the naive version is exponential."],
    interview: [
      {
        q: "How do you make Fibonacci fast?",
        a: "Memoize it (cache each fib(k) the first time) or build it bottom-up with two variables: O(n) time and O(1) space.",
      },
      {
        q: "How many calls does naive fib(n) make?",
        a: "2 · fib(n + 1) − 1, which grows exponentially. fib(5) alone makes 15 calls.",
      },
      {
        q: "Can you compute fib(n) faster than O(n)?",
        a: "Yes, in O(log n) using matrix exponentiation or the fast-doubling formulas.",
      },
    ],
  },

  hanoi: {
    summary:
      "Tower of Hanoi visualized: move n disks to another peg, one at a time, never a big disk on a small one. Takes exactly 2ⁿ − 1 moves.",
    complexity: [
      { label: "Moves", value: "2ⁿ − 1", note: "the minimum possible" },
      { label: "Time", value: "O(2ⁿ)" },
      { label: "Space", value: "O(n)", note: "call stack" },
    ],
    whenToUse: ["Learning divide and conquer: solve n disks by solving n − 1 disks twice."],
    avoidWhen: ["Large n: 64 disks would take 2⁶⁴ − 1 moves."],
    interview: [
      {
        q: "Why does it take 2ⁿ − 1 moves?",
        a: "Move n − 1 disks to the spare peg, move the largest disk, then move the n − 1 disks back on top. That's T(n) = 2T(n − 1) + 1, which solves to 2ⁿ − 1.",
      },
      {
        q: "Can it be done in fewer moves?",
        a: "No. The largest disk must move at least once, and every disk above it must be moved off and back on, so 2ⁿ − 1 is the minimum.",
      },
      {
        q: "Is there an iterative solution?",
        a: "Yes: alternate between moving the smallest disk one peg in a fixed direction and making the only other legal move.",
      },
    ],
  },
};
