import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { TREE_GUIDES } from "@/lib/guides/trees";
import { TREE_OPS, TREE_OP_LIST, type TreeOpKey } from "@/lib/trees";
import { TreeVisualizer } from "@/components/TreeVisualizer";

type PageProps = {
  params: Promise<{ operation: string }>;
};

function isTreeOpKey(slug: string): slug is TreeOpKey {
  return slug in TREE_OPS;
}

export function generateStaticParams() {
  return TREE_OP_LIST.map((op) => ({ operation: op.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { operation: slug } = await params;
  if (!isTreeOpKey(slug)) return { title: "Operation not found" };
  const op = TREE_OPS[slug];
  return pageMetadata({
    title: `${op.name} Visualizer | AlgoThrive`,
    description: TREE_GUIDES[slug].summary,
    path: `/trees/${slug}`,
  });
}

export default async function TreeOperationPage({ params }: PageProps) {
  const { operation: slug } = await params;

  if (!isTreeOpKey(slug)) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <TreeVisualizer opKey={slug} />
      <AlgorithmGuide name={TREE_OPS[slug].name} guide={TREE_GUIDES[slug]} path={`/trees/${slug}`} />
    </main>
  );
}
