import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Sorting",
    title: "12 algorithms, bar by bar",
    subtitle: "Bubble, selection, insertion, merge, quick, heap, shell, counting, radix, bucket, cocktail and gnome sort.",
  });
}
