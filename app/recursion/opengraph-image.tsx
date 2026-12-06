import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Recursion",
    title: "Call stacks you can see",
    subtitle: "Factorial, GCD, Fibonacci and Tower of Hanoi as a live call stack and call tree.",
  });
}
