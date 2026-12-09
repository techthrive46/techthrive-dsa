import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Hashing",
    title: "What happens inside a HashMap",
    subtitle: "Hash functions, collisions, chaining, linear probing, Two Sum and counting.",
  });
}
