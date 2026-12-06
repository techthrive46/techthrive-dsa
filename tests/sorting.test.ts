import { describe, expect, it } from "vitest";
import { ALGO_LIST, buildFrames } from "@/lib/sorting";
import { ARRAY_LIMITS } from "@/lib/inputs";
import { ascending, randomArrays } from "./helpers";

/** Hand-picked inputs that tend to break sorts, plus 60 random ones within the input limits. */
const INPUTS: number[][] = [
  [8, 3, 11, 6, 1, 9, 4, 7], // the default
  [1, 2, 3, 4, 5, 6], // already sorted
  [9, 8, 7, 6, 5, 4, 3, 2, 1], // reversed
  [5, 5, 5, 5], // all equal
  [3, 1, 2], // smallest allowed size
  [2, 1, 2, 1, 2, 1, 2], // many duplicates
  [20, 1, 20, 1, 10], // the value limits
  [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5], // largest allowed size, reversed
  ...randomArrays(1, 60, ARRAY_LIMITS),
];

const values = (frame: { array: { value: number }[] }) => frame.array.map((item) => item.value);

describe.each(ALGO_LIST)("$name", (algo) => {
  it.each(INPUTS.map((input) => [input.join(",")] as const))("sorts [%s]", (joined) => {
    const input = joined.split(",").map(Number);
    const frames = buildFrames(input, algo.key);
    const last = frames.at(-1)!;

    expect(frames.length).toBeGreaterThan(1);
    expect(values(frames[0]!)).toEqual(input);
    expect(values(last)).toEqual(ascending(input));
    expect([...last.sorted].sort((x, y) => x - y)).toEqual(input.map((_, i) => i));
  });

  // Counting, radix and bucket sort copy values back into the array one slot at a time, as the
  // real algorithms do, so mid-copy a value can briefly appear twice. For them, check only that
  // nothing outside the input ever shows up.
  const writesBack = ["counting", "radix", "bucket"].includes(algo.key);

  it.skipIf(writesBack)("keeps every frame a rearrangement of the input", () => {
    for (const input of INPUTS) {
      for (const frame of buildFrames(input, algo.key)) {
        expect(ascending(values(frame))).toEqual(ascending(input));
      }
    }
  });

  it.runIf(writesBack)("only ever shows values from the input", () => {
    for (const input of INPUTS) {
      for (const frame of buildFrames(input, algo.key)) {
        expect(frame.array).toHaveLength(input.length);
        for (const v of values(frame)) expect(input).toContain(v);
      }
    }
  });

  it("highlights only real pseudocode lines and real array indices", () => {
    for (const input of INPUTS) {
      for (const frame of buildFrames(input, algo.key)) {
        expect(frame.line).toBeGreaterThanOrEqual(0);
        expect(frame.line).toBeLessThan(algo.pseudocode.length);
        for (const i of [...frame.comparing, ...frame.swapping, ...frame.sorted]) {
          expect(i).toBeGreaterThanOrEqual(0);
          expect(i).toBeLessThan(input.length);
        }
        expect(frame.caption.trim()).not.toBe("");
      }
    }
  });

  it("never lets the comparison or swap counters go backwards", () => {
    for (const input of INPUTS) {
      const frames = buildFrames(input, algo.key);
      for (let i = 1; i < frames.length; i++) {
        expect(frames[i]!.comparisons).toBeGreaterThanOrEqual(frames[i - 1]!.comparisons);
        expect(frames[i]!.swaps).toBeGreaterThanOrEqual(frames[i - 1]!.swaps);
      }
    }
  });

  it.runIf(algo.stable)("is stable, as its info card claims", () => {
    // Each item's id is its starting index, so equal values must keep ascending ids.
    for (const input of INPUTS) {
      const last = buildFrames(input, algo.key).at(-1)!;
      for (let i = 1; i < last.array.length; i++) {
        const [prev, cur] = [last.array[i - 1]!, last.array[i]!];
        if (prev.value === cur.value) expect(cur.id).toBeGreaterThan(prev.id);
      }
    }
  });
});
