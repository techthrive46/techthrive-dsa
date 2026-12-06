import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Trees",
    title: "BSTs and AVL rotations",
    subtitle: "Insert, delete, in-order, pre-order and post-order traversals, and AVL rotations, node by node.",
  });
}
