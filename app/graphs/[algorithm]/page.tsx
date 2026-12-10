import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { GRAPH_GUIDES } from "@/lib/guides/graphs";
import { GRAPH_OPS, GRAPH_OP_LIST, type GraphKey } from "@/lib/graphs";
import { GraphVisualizer } from "@/components/GraphVisualizer";

type PageProps = {
  params: Promise<{ algorithm: string }>;
};

function isGraphKey(slug: string): slug is GraphKey {
  return slug in GRAPH_OPS;
}

export function generateStaticParams() {
  return GRAPH_OP_LIST.map((op) => ({ algorithm: op.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { algorithm: slug } = await params;
  if (!isGraphKey(slug)) return { title: "Algorithm not found" };
  return pageMetadata({
    title: `${GRAPH_OPS[slug].name} Visualizer | AlgoThrive`,
    description: GRAPH_GUIDES[slug].summary,
    path: `/graphs/${slug}`,
  });
}

export default async function GraphAlgorithmPage({ params }: PageProps) {
  const { algorithm: slug } = await params;
  if (!isGraphKey(slug)) notFound();

  return (
    <main className="flex flex-1 flex-col">
      <GraphVisualizer op={slug} />
      <AlgorithmGuide name={GRAPH_OPS[slug].name} guide={GRAPH_GUIDES[slug]} path={`/graphs/${slug}`} />
    </main>
  );
}
