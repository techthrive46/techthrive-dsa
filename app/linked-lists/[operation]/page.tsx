import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { LINKED_LIST_GUIDES } from "@/lib/guides/linkedLists";
import { LIST_OPS, LIST_OP_LIST, type ListOpKey } from "@/lib/linkedLists";
import { LinkedListVisualizer } from "@/components/LinkedListVisualizer";

type PageProps = {
  params: Promise<{ operation: string }>;
};

function isListOpKey(slug: string): slug is ListOpKey {
  return slug in LIST_OPS;
}

export function generateStaticParams() {
  return LIST_OP_LIST.map((op) => ({ operation: op.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { operation: slug } = await params;
  if (!isListOpKey(slug)) return { title: "Operation not found" };
  const op = LIST_OPS[slug];
  return pageMetadata({
    title: `${op.name} Visualizer | AlgoThrive`,
    description: LINKED_LIST_GUIDES[slug].summary,
    path: `/linked-lists/${slug}`,
  });
}

export default async function LinkedListOperationPage({ params }: PageProps) {
  const { operation: slug } = await params;

  if (!isListOpKey(slug)) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <LinkedListVisualizer opKey={slug} />
      <AlgorithmGuide name={LIST_OPS[slug].name} guide={LINKED_LIST_GUIDES[slug]} path={`/linked-lists/${slug}`} />
    </main>
  );
}
