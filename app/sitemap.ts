import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { ALGO_LIST } from "@/lib/sorting";
import { SEARCH_ALGO_LIST } from "@/lib/searching";
import { TREE_OP_LIST } from "@/lib/trees";
import { RECURSION_ALGO_LIST } from "@/lib/recursion";
import { LIST_OP_LIST } from "@/lib/linkedLists";
import { STRUCTURE_LIST } from "@/lib/stacksQueues";
import { TP_LIST } from "@/lib/twoPointers";
import { HASH_OP_LIST } from "@/lib/hashing";
import { GRAPH_OP_LIST } from "@/lib/graphs";

/** Every topic page and every visualizer, built from the same lists the routes use. */
export default function sitemap(): MetadataRoute.Sitemap {
  const topics: [string, readonly { key: string }[]][] = [
    ["sorting", ALGO_LIST],
    ["searching", SEARCH_ALGO_LIST],
    ["trees", TREE_OP_LIST],
    ["recursion", RECURSION_ALGO_LIST],
    ["linked-lists", LIST_OP_LIST],
    ["stacks-queues", STRUCTURE_LIST],
    ["two-pointers", TP_LIST],
    ["hashing", HASH_OP_LIST],
    ["graphs", GRAPH_OP_LIST],
  ];

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...topics.flatMap(([topic, items]) => [
      { url: `${SITE_URL}/${topic}`, changeFrequency: "weekly" as const, priority: 0.8 },
      ...items.map((item) => ({
        url: `${SITE_URL}/${topic}/${item.key}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ]),
  ];
}
