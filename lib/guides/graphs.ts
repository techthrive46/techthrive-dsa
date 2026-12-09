import type { GraphKey } from "@/lib/graphs";
import type { Guide } from "@/lib/guides/types";

export const GRAPH_GUIDES: Record<GraphKey, Guide> = {
  bfs: {
    summary:
      "Breadth-first search visualized: watch the queue spread out from the start, ring by ring. Shortest paths in unweighted graphs, in O(V + E).",
    complexity: [
      { label: "Time", value: "O(V + E)", note: "each node and edge is handled once" },
      { label: "Space", value: "O(V)", note: "the queue and the visited set" },
    ],
    whenToUse: [
      "Shortest path when every edge costs the same: fewest moves, fewest hops, word ladder.",
      "Level by level work: level order traversal of a tree, nearest exit in a grid, spreading problems like rotting oranges.",
    ],
    avoidWhen: [
      "Edges have different weights: use Dijkstra.",
      "The graph is very wide and memory is tight: the queue can hold a whole level at once.",
    ],
    note: "This graph is undirected and neighbors are visited in alphabetical order, so the run is the same every time.",
    interview: [
      {
        q: "Why does BFS find the shortest path in an unweighted graph?",
        a: "It finishes every node at distance d before it starts on distance d + 1. So the first time it reaches a node, no shorter route can exist.",
      },
      {
        q: "Why mark a node visited when it's added to the queue, not when it's taken out?",
        a: "Otherwise the same node can be added several times by different neighbors before it's processed, which wastes time and can blow up the queue.",
      },
      {
        q: "How do you run BFS on a grid?",
        a: "Treat each cell as a node and its up, down, left and right cells as neighbors. Put (row, col) pairs in the queue and skip walls and cells already seen.",
      },
    ],
  },
  dfs: {
    summary:
      "Depth-first search visualized with its call stack: go deep, hit a dead end, back up. The base of cycle detection, components and backtracking.",
    complexity: [
      { label: "Time", value: "O(V + E)" },
      { label: "Space", value: "O(V)", note: "the call stack can be as deep as the longest path" },
    ],
    whenToUse: [
      "Exploring everything reachable: counting islands, connected components, flood fill.",
      "Detecting cycles, topological sort, and any backtracking search like mazes and puzzles.",
    ],
    avoidWhen: [
      "You need the shortest path: DFS finds a path, not the shortest one. Use BFS.",
      "The graph is very deep: recursion can overflow the stack, so switch to an explicit stack.",
    ],
    note: "Neighbors are visited in alphabetical order. The number next to each node is the order it was visited in.",
    interview: [
      {
        q: "BFS or DFS: how do you choose?",
        a: "BFS for shortest paths and anything level by level. DFS for exploring all paths, cycles, components and backtracking. Both are O(V + E).",
      },
      {
        q: "How do you detect a cycle in an undirected graph with DFS?",
        a: "Keep track of the parent you came from. If you find a neighbor that's already visited and isn't your parent, there's a cycle.",
      },
      {
        q: "How do you write DFS without recursion?",
        a: "Use your own stack. Push the start, then repeatedly pop a node, skip it if visited, mark it, and push its unvisited neighbors.",
      },
    ],
  },
  dijkstra: {
    summary:
      "Dijkstra's algorithm visualized: a priority queue settles the closest node first and relaxes its edges. Shortest paths with weights, step by step.",
    complexity: [
      { label: "Time, with a heap", value: "O((V + E) log V)" },
      { label: "Time, with an array", value: "O(V²)", note: "better for very dense graphs" },
      { label: "Space", value: "O(V + E)", note: "the queue can hold stale entries" },
    ],
    whenToUse: [
      "Cheapest route when edges have weights that aren't negative: maps, network delay, flight prices.",
      "Network delay time, path with minimum effort and similar interview problems.",
    ],
    avoidWhen: [
      "Some weights are negative: use Bellman-Ford.",
      "All weights are equal: plain BFS gives the same answer, faster.",
    ],
    note: "Old queue entries are skipped when they come out instead of being removed early. That's how most real implementations work.",
    interview: [
      {
        q: "Why doesn't Dijkstra work with negative weights?",
        a: "It treats a node's distance as final once settled. A negative edge found later could make a cheaper route to it, but Dijkstra never goes back to check.",
      },
      {
        q: "What does relaxing an edge mean?",
        a: "Checking whether going through the current node gives a neighbor a shorter distance than it has now, and updating it if so.",
      },
      {
        q: "How do you get the actual path, not just the distance?",
        a: "Store prev[neighbor] = node whenever you relax an edge. At the end, follow prev back from the target to the start and reverse it.",
      },
    ],
  },
  "topological-sort": {
    summary:
      "Topological sort with Kahn's algorithm, visualized: in-degree counts, a queue of ready nodes, and cycle detection. The course schedule problem, solved.",
    complexity: [
      { label: "Time", value: "O(V + E)" },
      { label: "Space", value: "O(V)" },
    ],
    whenToUse: [
      "Ordering tasks with dependencies: course schedule, build systems, spreadsheet formulas.",
      "Checking whether a set of dependencies has a cycle.",
    ],
    avoidWhen: [
      "The graph is undirected or has a cycle: no topological order exists.",
    ],
    note: "When several nodes are ready at once, the queue takes them in alphabetical order. Other valid orders exist too.",
    interview: [
      {
        q: "Why can't a graph with a cycle be ordered?",
        a: "Every node in the cycle has to come after another node in the same cycle, so none of them can go first. Their in-degree never reaches 0.",
      },
      {
        q: "How do you do a topological sort with DFS instead?",
        a: "Run DFS and add each node to a list when it finishes, after all its descendants. Reverse that list and you have the order.",
      },
      {
        q: "Is the topological order unique?",
        a: "Only if each step has exactly one ready node. Whenever two nodes have no path between them, either can go first.",
      },
    ],
  },
};
