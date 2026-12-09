import { HASH_OPS, HASH_OP_LIST, type HashKey } from "@/lib/hashing";
import { HASHING_GUIDES } from "@/lib/guides/hashing";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return HASH_OP_LIST.map((item) => ({ operation: item.key }));
}

export default async function Image({ params }: { params: Promise<{ operation: string }> }) {
  const { operation: slug } = await params;
  const item = HASH_OPS[slug as HashKey];
  return ogImage({
    eyebrow: "Hashing",
    title: item?.name ?? "Hashing",
    subtitle: HASHING_GUIDES[slug as HashKey]?.summary ?? "Watch it run step by step.",
  });
}
