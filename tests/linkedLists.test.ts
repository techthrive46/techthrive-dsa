import { describe, expect, it } from "vitest";
import {
  LIST_OPS,
  LIST_OP_LIST,
  buildListFrames,
  checkListArgs,
  listInputOrDefault,
  listValues,
  randomListInput,
} from "@/lib/linkedLists";
import { LIST_LIMITS, parseIntList } from "@/lib/inputs";
import { randomArrays } from "./helpers";

const LISTS = randomArrays(7, 60, LIST_LIMITS);
const end = (frames: ReturnType<typeof buildListFrames>) => listValues(frames.at(-1)!);

describe("linked lists", () => {
  it("inserts at every position", () => {
    for (const list of LISTS) {
      for (let pos = 0; pos <= list.length; pos++) {
        const expected = [...list.slice(0, pos), 77, ...list.slice(pos)];
        expect(end(buildListFrames("insert", list, [77, pos]))).toEqual(expected);
      }
    }
  });

  it("never loses a node while inserting", () => {
    for (const list of LISTS) {
      for (let pos = 0; pos <= list.length; pos++) {
        for (const frame of buildListFrames("insert", list, [77, pos])) {
          expect(listValues(frame).length).toBeGreaterThanOrEqual(list.length);
        }
      }
    }
  });

  it("deletes the first match, or reports it missing", () => {
    for (const list of LISTS) {
      for (const value of [...list, 1, 99]) {
        const at = list.indexOf(value);
        const frames = buildListFrames("delete", list, [value]);
        expect(end(frames)).toEqual(list.filter((_, i) => i !== at));
        expect(frames.at(-1)!.result).toBe(at === -1 ? "not found" : "deleted");
      }
    }
  });

  it("reverses", () => {
    for (const list of LISTS) {
      expect(end(buildListFrames("reverse", list, []))).toEqual([...list].reverse());
    }
  });

  it("finds a cycle exactly when there is one, even with repeated values", () => {
    for (const list of [...LISTS, [5, 5, 5, 5]]) {
      for (let to = -1; to < list.length; to++) {
        const frames = buildListFrames("cycle", list, [to]);
        expect(frames.at(-1)!.result).toBe(to === -1 ? "no cycle" : "cycle");
      }
    }
  });

  it("only points at nodes and pseudocode lines that exist", () => {
    for (const { key } of LIST_OP_LIST) {
      for (let i = 0; i < 100; i++) {
        const { values, args } = randomListInput(key);
        expect(parseIntList(values.join(","), LIST_LIMITS).ok).toBe(true);
        expect(checkListArgs(key, values.length, args)).toBeNull();
        for (const f of buildListFrames(key, values, args)) {
          const ids = new Set(f.nodes.map((n) => n.id));
          const refs = [f.headId, ...f.pointers.map((p) => p.nodeId), ...f.nodes.map((n) => n.next)];
          for (const id of refs) if (id !== null) expect(ids.has(id)).toBe(true);
          expect(LIST_OPS[key].pseudocode[f.line]).toBeDefined();
        }
      }
    }
  });

  it("falls back to a valid run when a shared link is out of range", () => {
    expect(listInputOrDefault("insert", [1, 2], [9, 5])).toEqual({ values: [1, 2], args: [33, 2] });
    expect(listInputOrDefault("insert", [1, 2, 3], [9, 3])).toEqual({ values: [1, 2, 3], args: [9, 3] });
    expect(listInputOrDefault("cycle", [1, 2], [2])).toEqual({ values: [1, 2], args: [1] });
  });
});
