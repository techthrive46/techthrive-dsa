import { STRUCTURES, STRUCTURE_LIST, type StructureKey } from "@/lib/stacksQueues";
import { STACKS_QUEUES_GUIDES } from "@/lib/guides/stacksQueues";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return STRUCTURE_LIST.map((item) => ({ structure: item.key }));
}

export default async function Image({ params }: { params: Promise<{ structure: string }> }) {
  const { structure: slug } = await params;
  const item = STRUCTURES[slug as StructureKey];
  return ogImage({
    eyebrow: "Stacks & Queues",
    title: item?.name ?? "Stacks & Queues",
    subtitle: STACKS_QUEUES_GUIDES[slug as StructureKey]?.summary ?? "Watch it run step by step.",
  });
}
