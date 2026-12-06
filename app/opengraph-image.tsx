import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Visual DSA for students",
    title: "Data structures, drawn on paper.",
    subtitle:
      "Sorting, searching, trees, recursion, stacks and queues as animations you can play, pause and rewind.",
  });
}
