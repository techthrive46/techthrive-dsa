import { TREE_OPS, TREE_OP_LIST, type TreeOpKey } from "@/lib/trees";
import { TREE_GUIDES } from "@/lib/guides/trees";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return TREE_OP_LIST.map((item) => ({ operation: item.key }));
}

export default async function Image({ params }: { params: Promise<{ operation: string }> }) {
  const { operation: slug } = await params;
  const item = TREE_OPS[slug as TreeOpKey];
  return ogImage({
    eyebrow: "Trees",
    title: item?.name ?? "Trees",
    subtitle: TREE_GUIDES[slug as TreeOpKey]?.summary ?? "Watch it run step by step.",
  });
}
