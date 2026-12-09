import { describe, expect, it } from "vitest";
import { LANGUAGES, parseCode, type CodeSet } from "@/lib/code/types";
import { SORTING_CODE } from "@/lib/code/sorting";
import { SEARCHING_CODE } from "@/lib/code/searching";
import { TREES_CODE } from "@/lib/code/trees";
import { RECURSION_CODE } from "@/lib/code/recursion";
import { STACKS_QUEUES_CODE } from "@/lib/code/stacksQueues";
import { LINKED_LISTS_CODE } from "@/lib/code/linkedLists";
import { LIST_OPS, buildListFrames, listParams } from "@/lib/linkedLists";
import { ALGOS, buildFrames, type AlgoKey } from "@/lib/sorting";
import { SEARCH_ALGOS, buildSearchFrames, type SearchAlgoKey } from "@/lib/searching";
import { TREE_OPS, buildTreeFrames, type TreeOpKey } from "@/lib/trees";
import { RECURSION_ALGOS, buildRecursionFrames, type RecursionAlgoKey } from "@/lib/recursion";
import { STRUCTURES, buildStructureFrames, parseScript, type StructureKey } from "@/lib/stacksQueues";
import { TWO_POINTERS_CODE } from "@/lib/code/twoPointers";
import { HASHING_CODE } from "@/lib/code/hashing";
import { GRAPHS_CODE } from "@/lib/code/graphs";
import { TP_LIST, buildTpFrames, randomTpInput } from "@/lib/twoPointers";
import { HASH_OP_LIST, buildHashFrames, randomHashInput } from "@/lib/hashing";
import { GRAPH_OP_LIST, buildGraphFrames, parseEdges, randomGraphInput } from "@/lib/graphs";

/**
 * For each algorithm: its pseudocode, the C++/Java/Python sources, and the pseudocode lines its
 * animation actually highlights on a few typical inputs.
 */
type Case = { name: string; pseudocode: string[]; code: CodeSet; usedLines: () => number[] };

const lines = (frames: { line: number }[]) => frames.map((f) => f.line);

const CASES: Case[] = [
  ...Object.values(ALGOS).map((a) => ({
    name: `sorting/${a.key}`,
    pseudocode: a.pseudocode,
    code: SORTING_CODE[a.key as AlgoKey],
    usedLines: () =>
      [[8, 3, 11, 6, 1, 9, 4, 7], [5, 5, 5], [9, 8, 7, 6, 5, 4, 3, 2, 1], [1, 2, 3, 4]].flatMap((arr) =>
        lines(buildFrames(arr, a.key)),
      ),
  })),
  ...Object.values(SEARCH_ALGOS).map((a) => ({
    name: `searching/${a.key}`,
    pseudocode: a.pseudocode,
    code: SEARCHING_CODE[a.key as SearchAlgoKey],
    usedLines: () =>
      [1, 2, 9, 10, 20].flatMap((t) => lines(buildSearchFrames([2, 4, 6, 9, 11, 14, 17, 20], t, a.key))),
  })),
  ...Object.values(TREE_OPS).map((o) => ({
    name: `trees/${o.key}`,
    pseudocode: o.pseudocode,
    code: TREES_CODE[o.key as TreeOpKey],
    usedLines: () =>
      [o.defaultValues, [10, 20, 30], [30, 10, 20], [50, 30, 70, 20, 40, 60, 80, 35]].flatMap((v) =>
        [v[0]!, v[1]!, 35, 99].flatMap((t) => lines(buildTreeFrames(o.key, v, t))),
      ),
  })),
  ...Object.values(RECURSION_ALGOS).map((a) => ({
    name: `recursion/${a.key}`,
    pseudocode: a.pseudocode,
    code: RECURSION_CODE[a.key as RecursionAlgoKey],
    usedLines: () => lines(buildRecursionFrames(a.key, a.defaultParams)),
  })),
  ...Object.values(LIST_OPS).map((o) => ({
    name: `linked-lists/${o.key}`,
    pseudocode: o.pseudocode,
    code: LINKED_LISTS_CODE[o.key],
    usedLines: () => {
      const params = listParams(o.key, 3);
      return [params.map((p) => p.min), params.map((p) => p.max), params.map(() => 2)].flatMap((args) =>
        lines(buildListFrames(o.key, [1, 2, 3], args)),
      );
    },
  })),
  ...Object.values(STRUCTURES).map((s) => ({
    name: `stacks-queues/${s.key}`,
    pseudocode: s.pseudocode,
    code: STACKS_QUEUES_CODE[s.key as StructureKey],
    usedLines: () => {
      const text = s.key === "stack" ? "push 1, push 2, pop, pop, pop" : "enqueue 1, enqueue 2, dequeue, dequeue, dequeue";
      const parsed = parseScript(s.key, text);
      return parsed.ok ? lines(buildStructureFrames(s.key, parsed.ops)) : [];
    },
  })),
  ...TP_LIST.map((p) => ({
    name: `two-pointers/${p.key}`,
    pseudocode: p.pseudocode,
    code: TWO_POINTERS_CODE[p.key],
    usedLines: () =>
      [{ items: p.defaultItems, args: p.defaultArgs }, ...Array.from({ length: 30 }, () => randomTpInput(p.key))].flatMap(
        ({ items, args }) => lines(buildTpFrames(p.key, items, args)),
      ),
  })),
  ...HASH_OP_LIST.map((o) => ({
    name: `hashing/${o.key}`,
    pseudocode: o.pseudocode,
    code: HASHING_CODE[o.key],
    usedLines: () =>
      [{ values: o.defaultValues, args: o.defaultArgs }, ...Array.from({ length: 30 }, () => randomHashInput(o.key))].flatMap(
        ({ values, args }) => lines(buildHashFrames(o.key, values, args)),
      ),
  })),
  ...GRAPH_OP_LIST.map((o) => ({
    name: `graphs/${o.key}`,
    pseudocode: o.pseudocode,
    code: GRAPHS_CODE[o.key],
    usedLines: () => {
      const cycle = parseEdges(o.key, "A-B:1, B-C:1, C-A:5, C-D:1, A-D:9");
      const runs = [
        { edges: o.defaultEdges, start: o.defaultStart },
        ...(cycle.ok ? [{ edges: cycle.edges, start: "A" }] : []),
        ...Array.from({ length: 30 }, () => randomGraphInput(o.key)),
      ];
      return runs.flatMap(({ edges, start }) => lines(buildGraphFrames(o.key, edges, start)));
    },
  })),
];

describe.each(CASES)("$name", ({ pseudocode, code, usedLines }) => {
  it.each(LANGUAGES)("$label tags only point at real pseudocode lines", ({ key }) => {
    const parsed = parseCode(code[key]);
    expect(parsed.length).toBeGreaterThan(0);
    for (const row of parsed) {
      for (const n of row.lines) {
        expect(Number.isInteger(n), `bad tag in "${row.text}"`).toBe(true);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThan(pseudocode.length);
      }
    }
  });

  it.each(LANGUAGES)("$label highlights a line for every step the animation shows", ({ key }) => {
    const tagged = new Set(parseCode(code[key]).flatMap((row) => row.lines));
    // The function-name header (line 0) often has no single line of code of its own.
    const missing = [...new Set(usedLines())].filter((n) => n !== 0 && !tagged.has(n));
    expect(missing.map((n) => `${n}: ${pseudocode[n]}`)).toEqual([]);
  });
});
