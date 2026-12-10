import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { HASHING_GUIDES } from "@/lib/guides/hashing";
import { HASH_OPS, HASH_OP_LIST, type HashKey } from "@/lib/hashing";
import { HashVisualizer } from "@/components/HashVisualizer";

type PageProps = {
  params: Promise<{ operation: string }>;
};

function isHashKey(slug: string): slug is HashKey {
  return slug in HASH_OPS;
}

export function generateStaticParams() {
  return HASH_OP_LIST.map((op) => ({ operation: op.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { operation: slug } = await params;
  if (!isHashKey(slug)) return { title: "Operation not found" };
  return pageMetadata({
    title: `${HASH_OPS[slug].name} Visualizer | AlgoThrive`,
    description: HASHING_GUIDES[slug].summary,
    path: `/hashing/${slug}`,
  });
}

export default async function HashingOperationPage({ params }: PageProps) {
  const { operation: slug } = await params;
  if (!isHashKey(slug)) notFound();

  return (
    <main className="flex flex-1 flex-col">
      <HashVisualizer op={slug} />
      <AlgorithmGuide name={HASH_OPS[slug].name} guide={HASHING_GUIDES[slug]} path={`/hashing/${slug}`} />
    </main>
  );
}
