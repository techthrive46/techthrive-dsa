import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { SORTING_GUIDES } from "@/lib/guides/sorting";
import { ALGOS, ALGO_LIST, type AlgoKey } from "@/lib/sorting";
import { SortingVisualizer } from "@/components/SortingVisualizer";

type PageProps = {
  params: Promise<{ algorithm: string }>;
};

function isAlgoKey(slug: string): slug is AlgoKey {
  return slug in ALGOS;
}

export function generateStaticParams() {
  return ALGO_LIST.map((algo) => ({ algorithm: algo.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { algorithm: slug } = await params;
  if (!isAlgoKey(slug)) return { title: "Algorithm not found" };
  const algo = ALGOS[slug];
  return pageMetadata({
    title: `${algo.name} Visualizer | AlgoThrive`,
    description: SORTING_GUIDES[slug].summary,
    path: `/sorting/${slug}`,
  });
}

export default async function SortingAlgorithmPage({ params }: PageProps) {
  const { algorithm: slug } = await params;

  if (!isAlgoKey(slug)) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <SortingVisualizer algoKey={slug} />
      <AlgorithmGuide name={ALGOS[slug].name} guide={SORTING_GUIDES[slug]} path={`/sorting/${slug}`} />
    </main>
  );
}
