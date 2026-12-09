import { GRAPH_OPS, GRAPH_OP_LIST, type GraphKey } from "@/lib/graphs";
import { GRAPH_GUIDES } from "@/lib/guides/graphs";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return GRAPH_OP_LIST.map((item) => ({ algorithm: item.key }));
}

export default async function Image({ params }: { params: Promise<{ algorithm: string }> }) {
  const { algorithm: slug } = await params;
  const item = GRAPH_OPS[slug as GraphKey];
  return ogImage({
    eyebrow: "Graphs",
    title: item?.name ?? "Graphs",
    subtitle: GRAPH_GUIDES[slug as GraphKey]?.summary ?? "Watch it run step by step.",
  });
}
