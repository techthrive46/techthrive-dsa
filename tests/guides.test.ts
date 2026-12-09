import { describe, expect, it } from "vitest";
import type { Guide } from "@/lib/guides/types";
import { SORTING_GUIDES } from "@/lib/guides/sorting";
import { SEARCHING_GUIDES } from "@/lib/guides/searching";
import { TREE_GUIDES } from "@/lib/guides/trees";
import { RECURSION_GUIDES } from "@/lib/guides/recursion";
import { STACKS_QUEUES_GUIDES } from "@/lib/guides/stacksQueues";
import { LINKED_LIST_GUIDES } from "@/lib/guides/linkedLists";
import { LIST_OP_LIST } from "@/lib/linkedLists";
import { ALGO_LIST } from "@/lib/sorting";
import { SEARCH_ALGO_LIST } from "@/lib/searching";
import { TREE_OP_LIST } from "@/lib/trees";
import { RECURSION_ALGO_LIST } from "@/lib/recursion";
import { STRUCTURE_LIST } from "@/lib/stacksQueues";
import { TWO_POINTER_GUIDES } from "@/lib/guides/twoPointers";
import { HASHING_GUIDES } from "@/lib/guides/hashing";
import { GRAPH_GUIDES } from "@/lib/guides/graphs";
import { TP_LIST } from "@/lib/twoPointers";
import { HASH_OP_LIST } from "@/lib/hashing";
import { GRAPH_OP_LIST } from "@/lib/graphs";

const TOPICS: [string, Record<string, Guide>, readonly { key: string }[]][] = [
  ["sorting", SORTING_GUIDES, ALGO_LIST],
  ["searching", SEARCHING_GUIDES, SEARCH_ALGO_LIST],
  ["trees", TREE_GUIDES, TREE_OP_LIST],
  ["recursion", RECURSION_GUIDES, RECURSION_ALGO_LIST],
  ["linked-lists", LINKED_LIST_GUIDES, LIST_OP_LIST],
  ["stacks-queues", STACKS_QUEUES_GUIDES, STRUCTURE_LIST],
  ["two-pointers", TWO_POINTER_GUIDES, TP_LIST],
  ["hashing", HASHING_GUIDES, HASH_OP_LIST],
  ["graphs", GRAPH_GUIDES, GRAPH_OP_LIST],
];

const ALL = TOPICS.flatMap(([topic, guides, list]) =>
  list.map((item) => ({ page: `${topic}/${item.key}`, guide: guides[item.key]! })),
);

describe("study notes", () => {
  it("exist for every visualizer page", () => {
    for (const { page, guide } of ALL) expect(guide, page).toBeDefined();
    expect(ALL).toHaveLength(47);
  });

  it.each(ALL)("$page: summary fits a search result (70–160 characters)", ({ guide }) => {
    // Google shows about 155–160 characters of a description before cutting it off.
    expect(guide.summary.length).toBeGreaterThanOrEqual(70);
    expect(guide.summary.length).toBeLessThanOrEqual(160);
  });

  it("never reuses a summary", () => {
    const summaries = ALL.map(({ guide }) => guide.summary);
    expect(new Set(summaries).size).toBe(summaries.length);
  });

  it.each(ALL)("$page: has complexity, uses and at least two interview questions", ({ guide }) => {
    expect(guide.complexity.length).toBeGreaterThan(0);
    expect(guide.whenToUse.length).toBeGreaterThan(0);
    expect(guide.avoidWhen.length).toBeGreaterThan(0);
    expect(guide.interview.length).toBeGreaterThanOrEqual(2);
    for (const { q, a } of guide.interview) {
      expect(q.trim().endsWith("?"), q).toBe(true);
      expect(a.trim().length).toBeGreaterThan(20);
    }
  });
});
