import { ALGOS, ALGO_LIST, type AlgoKey } from "@/lib/sorting";
import { SORTING_GUIDES } from "@/lib/guides/sorting";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return ALGO_LIST.map((item) => ({ algorithm: item.key }));
}

export default async function Image({ params }: { params: Promise<{ algorithm: string }> }) {
  const { algorithm: slug } = await params;
  const item = ALGOS[slug as AlgoKey];
  return ogImage({
    eyebrow: "Sorting",
    title: item?.name ?? "Sorting",
    subtitle: SORTING_GUIDES[slug as AlgoKey]?.summary ?? "Watch it run step by step.",
  });
}
