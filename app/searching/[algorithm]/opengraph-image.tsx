import { SEARCH_ALGOS, SEARCH_ALGO_LIST, type SearchAlgoKey } from "@/lib/searching";
import { SEARCHING_GUIDES } from "@/lib/guides/searching";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return SEARCH_ALGO_LIST.map((item) => ({ algorithm: item.key }));
}

export default async function Image({ params }: { params: Promise<{ algorithm: string }> }) {
  const { algorithm: slug } = await params;
  const item = SEARCH_ALGOS[slug as SearchAlgoKey];
  return ogImage({
    eyebrow: "Searching",
    title: item?.name ?? "Searching",
    subtitle: SEARCHING_GUIDES[slug as SearchAlgoKey]?.summary ?? "Watch it run step by step.",
  });
}
