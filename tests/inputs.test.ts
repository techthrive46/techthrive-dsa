import { describe, expect, it } from "vitest";
import {
  ARRAY_LIMITS,
  ARRAY_PRESETS,
  presetArray,
  TREE_LIMITS,
  intFromParam,
  intListFromParam,
  paramsFromParam,
  parseIntList,
  scriptFromParam,
} from "@/lib/inputs";

describe("parseIntList", () => {
  it("accepts commas, spaces or both", () => {
    expect(parseIntList("8, 3 11,6", ARRAY_LIMITS)).toEqual({ ok: true, values: [8, 3, 11, 6] });
  });

  it.each([
    ["1,2", "too few numbers"],
    [Array(17).fill(1).join(","), "too many numbers"],
    ["1,2,0", "a value below the minimum"],
    ["1,2,21", "a value above the maximum"],
    ["1,2,3.5", "a decimal"],
    ["1,2,abc", "a word"],
    ["1,2,-3", "a negative number"],
  ])("rejects %j (%s)", (text) => {
    expect(parseIntList(text, ARRAY_LIMITS).ok).toBe(false);
  });

  it("rejects repeated values only where they must be unique", () => {
    expect(parseIntList("5,5,5", ARRAY_LIMITS).ok).toBe(true);
    expect(parseIntList("50,30,50", TREE_LIMITS).ok).toBe(false);
  });
});

describe("reading shared links", () => {
  it("falls back to the default (undefined) on a missing or bad value", () => {
    expect(intListFromParam(null, ARRAY_LIMITS)).toBeUndefined();
    expect(intListFromParam("<script>", ARRAY_LIMITS)).toBeUndefined();
    expect(intListFromParam("8,3,11", ARRAY_LIMITS)).toEqual([8, 3, 11]);

    expect(intFromParam(null, 1, 20)).toBeUndefined();
    expect(intFromParam(" ", 1, 20)).toBeUndefined();
    expect(intFromParam("21", 1, 20)).toBeUndefined();
    expect(intFromParam("7", 1, 20)).toBe(7);
  });

  it("checks each recursion argument against its own range", () => {
    expect(paramsFromParam("48,18", [1, 1], [99, 99])).toEqual([48, 18]);
    expect(paramsFromParam("48", [1, 1], [99, 99])).toBeUndefined();
    expect(paramsFromParam("48,100", [1, 1], [99, 99])).toBeUndefined();
  });

  it("reads an operations script for the right structure only", () => {
    expect(scriptFromParam("push 5,pop", "stack")).toEqual([{ type: "push", value: 5 }, { type: "pop" }]);
    expect(scriptFromParam("push 5,pop", "queue")).toBeUndefined();
  });
});

describe("presetArray", () => {
  let seed = 1;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const isAscending = (values: number[]) => values.every((v, i) => i === 0 || values[i - 1] <= v);

  for (const { key } of ARRAY_PRESETS) {
    it(`${key} stays within the array limits`, () => {
      for (let run = 0; run < 200; run++) {
        const values = presetArray(key, 8, rand);
        expect(values).toHaveLength(8);
        const text = values.join(", ");
        expect(parseIntList(text, ARRAY_LIMITS)).toEqual({ ok: true, values });
      }
    });
  }

  it("sorted, reversed and nearly sorted have the right shape", () => {
    for (let run = 0; run < 200; run++) {
      expect(isAscending(presetArray("sorted", 8, rand))).toBe(true);
      expect(isAscending(presetArray("reversed", 8, rand).reverse())).toBe(true);
      const nearly = presetArray("nearly", 8, rand);
      expect(isAscending(nearly)).toBe(false);
      expect(isAscending([...nearly].sort((a, b) => a - b))).toBe(true);
    }
  });

  it("few unique uses at most three values", () => {
    for (let run = 0; run < 200; run++) {
      expect(new Set(presetArray("few-unique", 8, rand)).size).toBeLessThanOrEqual(3);
    }
  });
});
