import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { SEARCHING_GUIDES } from "@/lib/guides/searching";
import {
  SEARCH_ALGOS,
  SEARCH_ALGO_LIST,
  type SearchAlgoKey,
} from "@/lib/searching";
import { SearchVisualizer } from "@/components/SearchVisualizer";

type PageProps = {
  params: Promise<{ algorithm: string }>;
};

function isSearchAlgoKey(slug: string): slug is SearchAlgoKey {
  return slug in SEARCH_ALGOS;
}

export function generateStaticParams() {
  return SEARCH_ALGO_LIST.map((algo) => ({ algorithm: algo.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { algorithm: slug } = await params;
  if (!isSearchAlgoKey(slug)) return { title: "Algorithm not found" };
  const algo = SEARCH_ALGOS[slug];
  return pageMetadata({
    title: `${algo.name} Visualizer | AlgoThrive`,
    description: SEARCHING_GUIDES[slug].summary,
    path: `/searching/${slug}`,
  });
}

export default async function SearchingAlgorithmPage({ params }: PageProps) {
  const { algorithm: slug } = await params;

  if (!isSearchAlgoKey(slug)) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <SearchVisualizer algoKey={slug} />
      <AlgorithmGuide name={SEARCH_ALGOS[slug].name} guide={SEARCHING_GUIDES[slug]} path={`/searching/${slug}`} />
    </main>
  );
}
