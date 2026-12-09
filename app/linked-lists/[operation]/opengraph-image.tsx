import { LIST_OPS, LIST_OP_LIST, type ListOpKey } from "@/lib/linkedLists";
import { LINKED_LIST_GUIDES } from "@/lib/guides/linkedLists";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return LIST_OP_LIST.map((item) => ({ operation: item.key }));
}

export default async function Image({ params }: { params: Promise<{ operation: string }> }) {
  const { operation: slug } = await params;
  const item = LIST_OPS[slug as ListOpKey];
  return ogImage({
    eyebrow: "Linked Lists",
    title: item?.name ?? "Linked Lists",
    subtitle: LINKED_LIST_GUIDES[slug as ListOpKey]?.summary ?? "Watch it run step by step.",
  });
}
