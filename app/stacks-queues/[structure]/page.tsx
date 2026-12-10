import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { STACKS_QUEUES_GUIDES } from "@/lib/guides/stacksQueues";
import {
  STRUCTURES,
  STRUCTURE_LIST,
  type StructureKey,
} from "@/lib/stacksQueues";
import { StackQueueVisualizer } from "@/components/StackQueueVisualizer";

type PageProps = {
  params: Promise<{ structure: string }>;
};

function isStructureKey(slug: string): slug is StructureKey {
  return slug in STRUCTURES;
}

export function generateStaticParams() {
  return STRUCTURE_LIST.map((s) => ({ structure: s.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { structure: slug } = await params;
  if (!isStructureKey(slug)) return { title: "Structure not found" };
  const meta = STRUCTURES[slug];
  return pageMetadata({
    title: `${meta.name} Visualizer | AlgoThrive`,
    description: STACKS_QUEUES_GUIDES[slug].summary,
    path: `/stacks-queues/${slug}`,
  });
}

export default async function StackQueueDetailPage({ params }: PageProps) {
  const { structure: slug } = await params;

  if (!isStructureKey(slug)) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <StackQueueVisualizer structureKey={slug} />
      <AlgorithmGuide name={STRUCTURES[slug].name} guide={STACKS_QUEUES_GUIDES[slug]} path={`/stacks-queues/${slug}`} />
    </main>
  );
}
