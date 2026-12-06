import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Searching",
    title: "6 ways to find a value",
    subtitle: "Linear, binary, jump, interpolation, exponential and ternary search, with a shrinking lo…hi window.",
  });
}
