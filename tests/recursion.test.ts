import { describe, expect, it } from "vitest";
import { rng, randInt } from "./helpers";
import { RECURSION_ALGOS, RECURSION_ALGO_LIST, buildRecursionFrames, type Towers } from "@/lib/recursion";

/** Every allowed argument (or pair of arguments) for an algorithm, from its own limits. */
function allParams(key: keyof typeof RECURSION_ALGOS): number[][] {
  const { minParams, maxParams } = RECURSION_ALGOS[key];
  return minParams.reduce<number[][]>(
    (acc, min, i) =>
      acc.flatMap((prefix) =>
        Array.from({ length: maxParams[i]! - min + 1 }, (_, k) => [...prefix, min + k]),
      ),
    [[]],
  );
}

/** GCD allows 500 × 500 pairs; test the edges plus 400 random pairs instead of all 250,000. */
function someParams(key: keyof typeof RECURSION_ALGOS): number[][] {
  if (key !== "gcd") return allParams(key);
  const { minParams, maxParams } = RECURSION_ALGOS.gcd;
  const [lo, hi] = [minParams[0]!, maxParams[0]!];
  const next = rng(4);
  return [
    [lo, lo], [hi, hi], [lo, hi], [hi, lo], [48, 18], [18, 48], [499, 500], [256, 128], [377, 233],
    ...Array.from({ length: 400 }, () => [randInt(next, lo, hi), randInt(next, lo, hi)]),
  ];
}

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2));

describe.each(RECURSION_ALGO_LIST)("$name", (algo) => {
  it("unwinds the call stack completely and uses real pseudocode lines", () => {
    for (const params of someParams(algo.key)) {
      const frames = buildRecursionFrames(algo.key, params);
      expect(frames.length).toBeGreaterThan(1);
      expect(frames.at(-1)!.stack.filter((f) => f.status === "active")).toHaveLength(0);
      for (const frame of frames) {
        expect(frame.line).toBeGreaterThanOrEqual(0);
        expect(frame.line).toBeLessThan(algo.pseudocode.length);
      }
      for (let i = 1; i < frames.length; i++) {
        expect(frames[i]!.calls).toBeGreaterThanOrEqual(frames[i - 1]!.calls);
      }
    }
  });

  it("starts from its default arguments within its own limits", () => {
    algo.defaultParams.forEach((p, i) => {
      expect(p).toBeGreaterThanOrEqual(algo.minParams[i]!);
      expect(p).toBeLessThanOrEqual(algo.maxParams[i]!);
    });
  });
});

describe("results", () => {
  it.each(allParams("factorial"))("factorial(%i)", (n) => {
    expect(buildRecursionFrames("factorial", [n]).at(-1)!.result).toBe(factorial(n));
  });

  it("gcd on the edge cases and 400 random pairs", () => {
    for (const [a, b] of someParams("gcd")) {
      expect(buildRecursionFrames("gcd", [a!, b!]).at(-1)!.result, `gcd(${a}, ${b})`).toBe(gcd(a!, b!));
    }
  });

  it.each(allParams("fibonacci"))("fibonacci(%i), with one tree node per call", (n) => {
    const last = buildRecursionFrames("fibonacci", [n]).at(-1)!;
    expect(last.result).toBe(fib(n));
    // Naive recursion makes 2·fib(n+1) − 1 calls.
    expect(last.tree!.nodes).toHaveLength(2 * fib(n + 1) - 1);
    expect(last.calls).toBe(2 * fib(n + 1) - 1);
  });
});

describe("Tower of Hanoi", () => {
  const disksOnPegs = (t: Towers) => [...t.pegs.A, ...t.pegs.B, ...t.pegs.C].sort((x, y) => x - y);

  it.each(allParams("hanoi"))("moves %i disks legally in 2ⁿ − 1 moves", (n) => {
    const frames = buildRecursionFrames("hanoi", [n]);
    const all = Array.from({ length: n }, (_, i) => i + 1);
    let moves = 0;
    let prev: string | null = null;

    for (const frame of frames) {
      const t = frame.towers!;
      expect(t.totalDisks).toBe(n);
      expect(disksOnPegs(t)).toEqual(all); // no disk lost or duplicated
      for (const peg of Object.values(t.pegs)) {
        for (let i = 1; i < peg.length; i++) {
          expect(peg[i]!, "a bigger disk sits on a smaller one").toBeLessThan(peg[i - 1]!);
        }
      }
      const state = JSON.stringify(t.pegs);
      if (prev !== null && state !== prev) moves++;
      prev = state;
    }

    const last = frames.at(-1)!.towers!;
    expect(moves).toBe(2 ** n - 1);
    expect(last.pegs.A).toHaveLength(0);
    // All disks end stacked on a single peg.
    expect(Math.max(last.pegs.B.length, last.pegs.C.length)).toBe(n);
  });
});
