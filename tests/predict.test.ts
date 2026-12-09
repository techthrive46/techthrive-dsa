import { describe, expect, it } from "vitest";
import {
  graphQuestion,
  hashQuestion,
  listQuestion,
  twoPointerQuestion,
  pickQuestions,
  recursionQuestion,
  searchQuestion,
  sortingQuestion,
  structureQuestion,
  treeQuestion,
  type QuestionMap,
} from "@/lib/predict";
import { ALGO_LIST, buildFrames } from "@/lib/sorting";
import { SEARCH_ALGO_LIST, buildSearchFrames } from "@/lib/searching";
import { TREE_OP_LIST, buildTreeFrames } from "@/lib/trees";
import { RECURSION_ALGO_LIST, buildRecursionFrames } from "@/lib/recursion";
import { STRUCTURE_LIST, buildStructureFrames } from "@/lib/stacksQueues";
import { LIST_OP_LIST, buildListFrames, randomListInput } from "@/lib/linkedLists";
import { TP_LIST, buildTpFrames, randomTpInput } from "@/lib/twoPointers";
import { HASH_OP_LIST, buildHashFrames, randomHashInput } from "@/lib/hashing";
import { GRAPH_OP_LIST, buildGraphFrames, randomGraphInput } from "@/lib/graphs";
import { ARRAY_LIMITS } from "@/lib/inputs";
import { ascending, randomArrays } from "./helpers";

function checkWellFormed(questions: QuestionMap) {
  expect(questions.size).toBeLessThanOrEqual(10);
  for (const q of questions.values()) {
    expect(q.options, q.prompt).toContain(q.answer);
    expect(new Set(q.options).size, q.prompt).toBe(q.options.length);
    expect(q.options.length, q.prompt).toBeGreaterThanOrEqual(2);
    expect(q.options.length, q.prompt).toBeLessThanOrEqual(4);
    expect(`${q.prompt} ${q.options} ${q.explain}`).not.toMatch(/undefined|NaN|Infinity/);
  }
}

const ARRAYS = randomArrays(11, 25, ARRAY_LIMITS);

/** For each page, the questions from its default-style run first, then from other inputs. */
const PAGES: { page: string; runs: () => QuestionMap[] }[] = [
  ...ALGO_LIST.map((a) => ({
    page: `sorting/${a.key}`,
    runs: () =>
      [[8, 3, 11, 6, 1, 9, 4, 7], ...ARRAYS].map((arr) =>
        pickQuestions(buildFrames(arr, a.key), sortingQuestion(a.key)),
      ),
  })),
  ...SEARCH_ALGO_LIST.map((a) => ({
    page: `searching/${a.key}`,
    runs: () =>
      [[2, 4, 6, 9, 12, 15, 18, 20], ...ARRAYS.map(ascending)].flatMap((arr) =>
        [18, 12, 1, 20].map((t) => pickQuestions(buildSearchFrames(arr, t, a.key), searchQuestion(a.key))),
      ),
  })),
  ...TREE_OP_LIST.map((o) => ({
    page: `trees/${o.key}`,
    runs: () =>
      [o.defaultValues, [10, 20, 30], [30, 10, 20], [10, 30, 20], [50, 30, 70, 20, 40]].flatMap((v) =>
        [o.defaultTarget ?? 1, 20, 99].map((t) => pickQuestions(buildTreeFrames(o.key, v, t), treeQuestion(o.key))),
      ),
  })),
  ...RECURSION_ALGO_LIST.map((a) => ({
    page: `recursion/${a.key}`,
    runs: () =>
      [a.defaultParams, a.minParams, a.maxParams].map((p) =>
        pickQuestions(buildRecursionFrames(a.key, p), recursionQuestion(a.key)),
      ),
  })),
  ...STRUCTURE_LIST.map((s) => ({
    page: `stacks-queues/${s.key}`,
    runs: () => [pickQuestions(buildStructureFrames(s.key, s.defaultScript), structureQuestion)],
  })),
  ...LIST_OP_LIST.map((o) => ({
    page: `linked-lists/${o.key}`,
    runs: () =>
      [
        { values: o.defaultValues, args: o.defaultArgs },
        ...Array.from({ length: 50 }, () => randomListInput(o.key)),
        ...(o.key === "cycle" ? [{ values: [5, 5, 5], args: [0] }] : []),
      ].map(({ values, args }) => pickQuestions(buildListFrames(o.key, values, args), listQuestion(o.key))),
  })),
  ...TP_LIST.map((p) => ({
    page: `two-pointers/${p.key}`,
    runs: () =>
      [{ items: p.defaultItems, args: p.defaultArgs }, ...Array.from({ length: 50 }, () => randomTpInput(p.key))].map(
        ({ items, args }) => pickQuestions(buildTpFrames(p.key, items, args), twoPointerQuestion(p.key)),
      ),
  })),
  ...HASH_OP_LIST.map((o) => ({
    page: `hashing/${o.key}`,
    runs: () =>
      [{ values: o.defaultValues, args: o.defaultArgs }, ...Array.from({ length: 50 }, () => randomHashInput(o.key))].map(
        ({ values, args }) => pickQuestions(buildHashFrames(o.key, values, args), hashQuestion(o.key)),
      ),
  })),
  ...GRAPH_OP_LIST.map((o) => ({
    page: `graphs/${o.key}`,
    runs: () =>
      [{ edges: o.defaultEdges, start: o.defaultStart }, ...Array.from({ length: 50 }, () => randomGraphInput(o.key))].map(
        ({ edges, start }) => pickQuestions(buildGraphFrames(o.key, edges, start), graphQuestion(o.key)),
      ),
  })),
];

describe("predict mode", () => {
  it.each(PAGES)("$page asks something, and every question is answerable", ({ runs }) => {
    const all = runs();
    expect(all[0]!.size).toBeGreaterThan(0);
    all.forEach(checkWellFormed);
  });

  it.each(["bubble", "cocktail", "gnome", "insertion", "shell"] as const)(
    "%s: says swap exactly when the left value is bigger",
    (algo) => {
      for (const arr of ARRAYS) {
        const frames = buildFrames(arr, algo);
        for (const [i, q] of pickQuestions(frames, sortingQuestion(algo))) {
          const { array, comparing } = frames[i]!;
          const bigger = array[comparing[0]!]!.value > array[comparing[1]!]!.value;
          expect(q.answer).toBe(bigger ? "Swap" : "No swap");
        }
      }
    },
  );

  it("heap: the largest of parent and children decides", () => {
    for (const arr of ARRAYS) {
      const frames = buildFrames(arr, "heap");
      for (const [i, q] of pickQuestions(frames, sortingQuestion("heap"))) {
        const [parent, ...children] = frames[i]!.comparing.map((k) => frames[i]!.array[k]!.value);
        const max = Math.max(...children);
        expect(q.answer).toBe(max > parent! ? `Swap with ${max}` : "No swap");
      }
    }
  });

  it("stack pops the last value in, queue the first", () => {
    for (const s of STRUCTURE_LIST) {
      const frames = buildStructureFrames(s.key, s.defaultScript);
      for (const [i, q] of pickQuestions(frames, structureQuestion)) {
        const values = frames[i]!.elements.map((e) => e.value);
        expect(q.answer).toBe(String(s.key === "stack" ? values.at(-1) : values[0]));
      }
    }
  });
});
