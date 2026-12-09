import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Linked Lists",
    title: "Linked lists, arrow by arrow",
    subtitle: "Insert, delete, reverse, and detect a cycle with slow and fast pointers.",
  });
}
