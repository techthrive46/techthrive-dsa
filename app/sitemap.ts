import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { ALGO_LIST } from "@/lib/sorting";
import { SEARCH_ALGO_LIST } from "@/lib/searching";
import { TREE_OP_LIST } from "@/lib/trees";
import { RECURSION_ALGO_LIST } from "@/lib/recursion";
import { STRUCTURE_LIST } from "@/lib/stacksQueues";

/** Every topic page and every visualizer, built from the same lists the routes use. */
export default function sitemap(): MetadataRoute.Sitemap {
  const topics: [string, readonly { key: string }[]][] = [
    ["sorting", ALGO_LIST],
    ["searching", SEARCH_ALGO_LIST],
    ["trees", TREE_OP_LIST],
    ["recursion", RECURSION_ALGO_LIST],
    ["stacks-queues", STRUCTURE_LIST],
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
