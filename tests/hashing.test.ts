import { describe, expect, it } from "vitest";
import {
  HASH_OPS,
  HASH_OP_LIST,
  buildHashFrames,
  checkHashArgs,
  hashInputOrDefault,
  parseHashValues,
  randomHashInput,
} from "@/lib/hashing";
import { randomArrays, rng, randInt } from "./helpers";

const next = rng(42);
/** Unique keys, as the table problems need. */
const KEY_SETS = Array.from({ length: 80 }, () => {
  const set = new Set<number>();
  const size = randInt(next, 3, 10);
  while (set.size < size) set.add(randInt(next, 1, 99));
  return [...set];
});
const last = <T,>(a: T[]) => a.at(-1)!;

describe("hashing", () => {
  it("chaining puts every key in bucket key % m, in insertion order", () => {
    for (const keys of KEY_SETS) {
      for (let m = 3; m <= 10; m++) {
        const frames = buildHashFrames("chaining", keys, [m]);
        const table = last(frames).table;
        for (let i = 0; i < m; i++) {
          expect(table[i]!.entries.map((e) => e.key)).toEqual(keys.filter((k) => k % m === i));
        }
        const collisions = keys.filter((k, i) => keys.slice(0, i).some((j) => j % m === k % m)).length;
        expect(last(frames).result).toBe(`${collisions} collision${collisions === 1 ? "" : "s"}`);
      }
    }
  });

  it("linear probing matches a plain implementation", () => {
    for (const keys of KEY_SETS) {
      for (let m = Math.max(3, keys.length); m <= 12; m++) {
        const expected: (number | null)[] = Array(m).fill(null);
        let probes = 0;
        for (const k of keys) {
          let i = k % m;
          while (expected[i] !== null) {
            i = (i + 1) % m;
            probes++;
          }
          expected[i] = k;
        }
        const frames = buildHashFrames("linear-probing", keys, [m]);
        expect(last(frames).table.map((b) => b.entries[0]?.key ?? null)).toEqual(expected);
        expect(last(frames).steps).toBe(probes);
        for (const f of frames) for (const b of f.table) expect(b.entries.length).toBeLessThanOrEqual(1);
      }
    }
  });

  it("two sum finds a pair exactly when one exists", () => {
    for (const arr of randomArrays(3, 60, HASH_OPS["two-sum"].limits)) {
      for (let target = 2; target <= 40; target++) {
        const exists = arr.some((x, i) => arr.some((y, j) => i < j && x + y === target));
        const result = last(buildHashFrames("two-sum", arr, [target])).result!;
        expect(result === "no pair", `${arr} → ${target}`).toBe(!exists);
        if (exists) {
          const [i, j] = result.slice(1, -1).split(", ").map(Number);
          expect(i!).toBeLessThan(j!);
          expect(arr[i!]! + arr[j!]!).toBe(target);
        }
      }
    }
  });

  it("frequency counts every value and picks the first most common one", () => {
    for (const arr of randomArrays(4, 80, HASH_OPS.frequency.limits)) {
      const frames = buildHashFrames("frequency", arr, []);
      const counts = new Map<number, number>();
      for (const x of arr) counts.set(x, (counts.get(x) ?? 0) + 1);
      expect(last(frames).map.map((e) => [e.key, e.value])).toEqual([...counts]);
      const max = Math.max(...counts.values());
      expect(last(frames).result).toBe(String(arr.find((x) => counts.get(x) === max)));
    }
  });

  it("random inputs are valid and frames stay well formed", () => {
    for (const { key, pseudocode } of HASH_OP_LIST) {
      for (let i = 0; i < 100; i++) {
        const { values, args } = randomHashInput(key);
        expect(parseHashValues(key, values.join(",")).ok, `${key}: ${values}`).toBe(true);
        expect(checkHashArgs(key, values.length, args), `${key}: ${values} ${args}`).toBeNull();
        for (const f of buildHashFrames(key, values, args)) {
          expect(pseudocode[f.line]).toBeDefined();
          if (f.current !== null) expect(f.current < values.length).toBe(true);
          expect(`${f.caption} ${f.note}`).not.toMatch(/undefined|NaN|Infinity/);
        }
      }
    }
  });

  it("rejects repeated keys for the tables and too small a probing table", () => {
    expect(parseHashValues("chaining", "4, 9, 4").ok).toBe(false);
    expect(parseHashValues("two-sum", "4, 9, 4").ok).toBe(true);
    expect(checkHashArgs("linear-probing", 6, [5])).toMatch(/at least 6 slots/);
    expect(hashInputOrDefault("linear-probing", "1,2,3,4,5", [4])).toEqual({ values: [1, 2, 3, 4, 5], args: [10] });
  });
});
