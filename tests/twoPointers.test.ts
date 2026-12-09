import { describe, expect, it } from "vitest";
import {
  TP_LIST,
  TP_NUMBER_LIMITS,
  TP_PROBLEMS,
  buildTpFrames,
  checkTpArgs,
  parseTpValues,
  randomTpInput,
  tpInputOrDefault,
  type TpFrame,
} from "@/lib/twoPointers";
import { ascending, randomArrays, rng, randInt } from "./helpers";

const ARRAYS = randomArrays(21, 80, TP_NUMBER_LIMITS);
const result = (frames: TpFrame[]) => frames.at(-1)!.result;
const strs = (a: number[]) => a.map(String);

describe("two pointers & sliding window", () => {
  it("pair sum finds a pair exactly when one exists", () => {
    for (const arr of ARRAYS.map(ascending)) {
      for (let target = 2; target <= 40; target++) {
        const exists = arr.some((x, i) => arr.some((y, j) => i < j && x + y === target));
        const r = result(buildTpFrames("pair-sum", strs(arr), [target]));
        expect(r === "no pair", `${arr} → ${target}`).toBe(!exists);
        if (exists) {
          const [i, j] = r!.slice(1, -1).split(", ").map(Number);
          expect(arr[i!]! + arr[j!]!).toBe(target);
        }
      }
    }
  });

  it("remove duplicates leaves the unique values at the front", () => {
    for (const arr of ARRAYS.map(ascending)) {
      const frames = buildTpFrames("remove-duplicates", strs(arr), []);
      const unique = [...new Set(arr)];
      expect(result(frames)).toBe(String(unique.length));
      expect(frames.at(-1)!.cells.slice(0, unique.length).map((c) => Number(c.label))).toEqual(unique);
    }
  });

  it("max sum of k matches adding every window", () => {
    for (const arr of ARRAYS) {
      for (let k = 1; k <= arr.length; k++) {
        let best = -Infinity;
        for (let i = 0; i + k <= arr.length; i++) best = Math.max(best, arr.slice(i, i + k).reduce((a, b) => a + b));
        expect(result(buildTpFrames("max-sum-window", strs(arr), [k]))).toBe(String(best));
      }
    }
  });

  it("shortest window matches checking every subarray", () => {
    for (const arr of ARRAYS) {
      for (const target of [1, 7, 15, 30, 60, 99]) {
        let best = 0;
        for (let i = 0; i < arr.length; i++) {
          let sum = 0;
          for (let j = i; j < arr.length; j++) {
            sum += arr[j]!;
            if (sum >= target) {
              if (best === 0 || j - i + 1 < best) best = j - i + 1;
              break;
            }
          }
        }
        expect(result(buildTpFrames("min-window", strs(arr), [target]))).toBe(String(best));
      }
    }
  });

  it("longest substring without repeats matches checking every substring", () => {
    const next = rng(5);
    for (let t = 0; t < 200; t++) {
      const word = Array.from({ length: randInt(next, 3, 12) }, () => "abcdef"[randInt(next, 0, 5)]!);
      let best = 0;
      for (let i = 0; i < word.length; i++) {
        for (let j = i; j < word.length; j++) {
          if (new Set(word.slice(i, j + 1)).size === j - i + 1) best = Math.max(best, j - i + 1);
        }
      }
      expect(result(buildTpFrames("longest-unique", word, [])), word.join("")).toBe(String(best));
    }
  });

  it("only points at cells and pseudocode lines that exist", () => {
    for (const { key } of TP_LIST) {
      for (let i = 0; i < 100; i++) {
        const { items, args } = randomTpInput(key);
        const text = TP_PROBLEMS[key].kind === "letters" ? items.join("") : items.join(",");
        expect(parseTpValues(key, text).ok, `${key}: ${text}`).toBe(true);
        expect(checkTpArgs(key, items.length, args), `${key}: ${text} ${args}`).toBeNull();
        for (const f of buildTpFrames(key, items, args)) {
          expect(f.pointers.length).toBeLessThanOrEqual(2);
          for (const p of f.pointers) expect(p.index >= 0 && p.index < items.length).toBe(true);
          for (const r of [f.window, f.best]) {
            if (r) expect(0 <= r.lo && r.lo <= r.hi && r.hi < items.length).toBe(true);
          }
          expect(TP_PROBLEMS[key].pseudocode[f.line]).toBeDefined();
          expect(`${f.caption} ${f.note}`).not.toMatch(/undefined|NaN|Infinity/);
        }
      }
    }
  });

  it("sorts input for the problems that need it, and checks letters", () => {
    expect(parseTpValues("pair-sum", "9, 2, 5")).toEqual({ ok: true, items: ["2", "5", "9"] });
    expect(parseTpValues("max-sum-window", "9, 2, 5")).toEqual({ ok: true, items: ["9", "2", "5"] });
    expect(parseTpValues("longest-unique", "Pw wKew")).toEqual({ ok: true, items: [..."pwwkew"] });
    expect(parseTpValues("longest-unique", "ab1").ok).toBe(false);
  });

  it("falls back to a valid run when a shared link is out of range", () => {
    expect(tpInputOrDefault("max-sum-window", "1,2,3", [9])).toEqual({ items: ["1", "2", "3"], args: [3] });
    expect(tpInputOrDefault("max-sum-window", "1,2", [9])).toEqual({
      items: TP_PROBLEMS["max-sum-window"].defaultItems,
      args: [3],
    });
    expect(tpInputOrDefault("pair-sum", "nonsense", [10]).items).toEqual(TP_PROBLEMS["pair-sum"].defaultItems);
  });
});
