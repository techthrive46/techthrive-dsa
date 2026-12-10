import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { RECURSION_GUIDES } from "@/lib/guides/recursion";
import {
  RECURSION_ALGOS,
  RECURSION_ALGO_LIST,
  type RecursionAlgoKey,
} from "@/lib/recursion";
import { RecursionVisualizer } from "@/components/RecursionVisualizer";

type PageProps = {
  params: Promise<{ algorithm: string }>;
};

function isRecursionAlgoKey(slug: string): slug is RecursionAlgoKey {
  return slug in RECURSION_ALGOS;
}

export function generateStaticParams() {
  return RECURSION_ALGO_LIST.map((algo) => ({ algorithm: algo.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { algorithm: slug } = await params;
  if (!isRecursionAlgoKey(slug)) return { title: "Algorithm not found" };
  const algo = RECURSION_ALGOS[slug];
  return pageMetadata({
    title: `${algo.name} Visualizer | AlgoThrive`,
    description: RECURSION_GUIDES[slug].summary,
    path: `/recursion/${slug}`,
  });
}

export default async function RecursionAlgorithmPage({ params }: PageProps) {
  const { algorithm: slug } = await params;

  if (!isRecursionAlgoKey(slug)) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <RecursionVisualizer algoKey={slug} />
      <AlgorithmGuide name={RECURSION_ALGOS[slug].name} guide={RECURSION_GUIDES[slug]} path={`/recursion/${slug}`} />
    </main>
  );
}
