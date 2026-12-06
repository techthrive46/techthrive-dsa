import { RECURSION_ALGOS, RECURSION_ALGO_LIST, type RecursionAlgoKey } from "@/lib/recursion";
import { RECURSION_GUIDES } from "@/lib/guides/recursion";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return RECURSION_ALGO_LIST.map((item) => ({ algorithm: item.key }));
}

export default async function Image({ params }: { params: Promise<{ algorithm: string }> }) {
  const { algorithm: slug } = await params;
  const item = RECURSION_ALGOS[slug as RecursionAlgoKey];
  return ogImage({
    eyebrow: "Recursion",
    title: item?.name ?? "Recursion",
    subtitle: RECURSION_GUIDES[slug as RecursionAlgoKey]?.summary ?? "Watch it run step by step.",
  });
}
