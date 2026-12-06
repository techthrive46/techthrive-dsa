import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Stacks & Queues",
    title: "Push, pop, enqueue, dequeue",
    subtitle: "Write a script of operations and watch a stack and a queue respond, one step at a time.",
  });
}
