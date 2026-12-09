import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Two Pointers & Sliding Window",
    title: "One pass instead of two loops",
    subtitle: "Pair sum, duplicates, max sum of k, shortest subarray and longest substring.",
  });
}
