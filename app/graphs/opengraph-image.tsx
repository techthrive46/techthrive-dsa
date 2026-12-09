import { OG_ALT, ogImage } from "@/lib/og";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "Graphs",
    title: "Graph algorithms you can watch",
    subtitle: "BFS, DFS, Dijkstra's shortest path and topological sort, on your own graphs.",
  });
}
