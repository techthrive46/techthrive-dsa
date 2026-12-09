import { TP_LIST, TP_PROBLEMS, type TpKey } from "@/lib/twoPointers";
import { TWO_POINTER_GUIDES } from "@/lib/guides/twoPointers";
import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return TP_LIST.map((item) => ({ problem: item.key }));
}

export default async function Image({ params }: { params: Promise<{ problem: string }> }) {
  const { problem: slug } = await params;
  const item = TP_PROBLEMS[slug as TpKey];
  return ogImage({
    eyebrow: "Two Pointers & Sliding Window",
    // The image font has no "≥" glyph.
    title: item?.name.replace("≥", "at least") ?? "Two Pointers",
    subtitle: TWO_POINTER_GUIDES[slug as TpKey]?.summary ?? "Watch it run step by step.",
  });
}
