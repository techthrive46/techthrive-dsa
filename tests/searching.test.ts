import { describe, expect, it } from "vitest";
import {
  MAX_TARGET,
  MIN_TARGET,
  SEARCH_ALGO_LIST,
  buildSearchFrames,
  prepareArray,
} from "@/lib/searching";
import { ARRAY_LIMITS } from "@/lib/inputs";
import { ascending, randomArrays } from "./helpers";

const ARRAYS: number[][] = [
  [2, 4, 6, 9, 11, 14, 17, 20],
  [5, 5, 5, 5],
  [1, 2, 3],
  [1, 20, 1, 20, 10],
  [3, 3, 3, 7, 7, 12, 12, 12, 19],
  Array.from({ length: 16 }, (_, i) => i + 1),
  ...randomArrays(2, 40, ARRAY_LIMITS),
];

const TARGETS = Array.from({ length: MAX_TARGET - MIN_TARGET + 1 }, (_, i) => MIN_TARGET + i);

describe.each(SEARCH_ALGO_LIST)("$name", (algo) => {
  it("sorts the input first only if it needs sorted data", () => {
    for (const input of ARRAYS) {
      expect(prepareArray(input, algo.key)).toEqual(algo.needsSorted ? ascending(input) : input);
    }
  });

  it("finds every target that is present, and reports every other one missing", () => {
    // Every allowed target against every array: 20 × 46 searches.
    for (const input of ARRAYS) {
      const present = new Set(input);
      for (const target of TARGETS) {
        const frames = buildSearchFrames(input, target, algo.key);
        const last = frames.at(-1)!;
        const where = `[${input}] target ${target}`;

        if (present.has(target)) {
          expect(last.status, where).toBe("found");
          expect(last.found, where).not.toBeNull();
          expect(last.array[last.found!]!.value, where).toBe(target);
        } else {
          expect(last.status, where).toBe("missing");
          expect(last.found, where).toBeNull();
        }
      }
    }
  });

  it("only points at real indices and real pseudocode lines", () => {
    for (const input of ARRAYS) {
      for (const target of [MIN_TARGET, 7, MAX_TARGET]) {
        const frames = buildSearchFrames(input, target, algo.key);
        for (const frame of frames) {
          const n = frame.array.length;
          expect(frame.line).toBeGreaterThanOrEqual(0);
          expect(frame.line).toBeLessThan(algo.pseudocode.length);
          if (frame.checking !== null) {
            expect(frame.checking).toBeGreaterThanOrEqual(0);
            expect(frame.checking).toBeLessThan(n);
          }
          for (const i of frame.ruledOut) {
            expect(i).toBeGreaterThanOrEqual(0);
            expect(i).toBeLessThan(n);
          }
          if (frame.window && frame.window.lo <= frame.window.hi) {
            expect(frame.window.lo).toBeGreaterThanOrEqual(0);
            expect(frame.window.hi).toBeLessThan(n);
          }
        }
        for (let i = 1; i < frames.length; i++) {
          expect(frames[i]!.comparisons).toBeGreaterThanOrEqual(frames[i - 1]!.comparisons);
        }
      }
    }
  });

  it("never rules out the index where the target was found", () => {
    for (const input of ARRAYS) {
      for (const target of new Set(input)) {
        const last = buildSearchFrames(input, target, algo.key).at(-1)!;
        expect(last.ruledOut).not.toContain(last.found);
      }
    }
  });
});
