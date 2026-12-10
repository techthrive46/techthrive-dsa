import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/site";
import { AlgorithmGuide } from "@/components/AlgorithmGuide";
import { TWO_POINTER_GUIDES } from "@/lib/guides/twoPointers";
import { TP_LIST, TP_PROBLEMS, type TpKey } from "@/lib/twoPointers";
import { TwoPointerVisualizer } from "@/components/TwoPointerVisualizer";

type PageProps = {
  params: Promise<{ problem: string }>;
};

function isTpKey(slug: string): slug is TpKey {
  return slug in TP_PROBLEMS;
}

export function generateStaticParams() {
  return TP_LIST.map((p) => ({ problem: p.key }));
}

export async function generateMetadata({ params }: PageProps) {
  const { problem: slug } = await params;
  if (!isTpKey(slug)) return { title: "Problem not found" };
  return pageMetadata({
    title: `${TP_PROBLEMS[slug].name} Visualizer | AlgoThrive`,
    description: TWO_POINTER_GUIDES[slug].summary,
    path: `/two-pointers/${slug}`,
  });
}

export default async function TwoPointerProblemPage({ params }: PageProps) {
  const { problem: slug } = await params;
  if (!isTpKey(slug)) notFound();

  return (
    <main className="flex flex-1 flex-col">
      <TwoPointerVisualizer problem={slug} />
      <AlgorithmGuide name={TP_PROBLEMS[slug].name} guide={TWO_POINTER_GUIDES[slug]} path={`/two-pointers/${slug}`} />
    </main>
  );
}
