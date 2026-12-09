import { describe, expect, it } from "vitest";
import {
  GRAPH_OPS,
  GRAPH_OP_LIST,
  buildGraphFrames,
  formatEdges,
  graphInputOrDefault,
  graphNodes,
  parseEdges,
  randomGraphInput,
  type EdgeInput,
  type GraphFrame,
} from "@/lib/graphs";

const last = (f: GraphFrame[]) => f.at(-1)!;

/** Undirected (or directed) adjacency, neighbors sorted. */
function adjacency(edges: EdgeInput[], directed: boolean) {
  const adj = new Map<string, { to: string; w: number }[]>(graphNodes(edges).map((n) => [n, []]));
  for (const e of edges) {
    adj.get(e.from)!.push({ to: e.to, w: e.weight ?? 1 });
    if (!directed) adj.get(e.to)!.push({ to: e.from, w: e.weight ?? 1 });
  }
  for (const list of adj.values()) list.sort((a, b) => a.to.localeCompare(b.to));
  return adj;
}

const GRAPHS = (key: "bfs" | "dfs" | "dijkstra" | "topological-sort") => [
  GRAPH_OPS[key].defaultEdges,
  ...Array.from({ length: 150 }, () => randomGraphInput(key).edges),
];

describe("graphs", () => {
  it("BFS visits in queue order and badges are shortest hop counts", () => {
    for (const edges of GRAPHS("bfs")) {
      const adj = adjacency(edges, false);
      for (const start of graphNodes(edges)) {
        const order = [start];
        const dist = new Map([[start, 0]]);
        for (let i = 0; i < order.length; i++) {
          for (const { to } of adj.get(order[i]!)!) {
            if (!dist.has(to)) {
              dist.set(to, dist.get(order[i]!)! + 1);
              order.push(to);
            }
          }
        }
        const end = last(buildGraphFrames("bfs", edges, start));
        expect(end.order).toEqual(order);
        for (const n of end.nodes) expect(n.badge).toBe(dist.has(n.id) ? String(dist.get(n.id)) : null);
      }
    }
  });

  it("DFS visits in recursive order and the call stack ends empty", () => {
    for (const edges of GRAPHS("dfs")) {
      const adj = adjacency(edges, false);
      const start = graphNodes(edges)[0]!;
      const order: string[] = [];
      const go = (id: string) => {
        order.push(id);
        for (const { to } of adj.get(id)!) if (!order.includes(to)) go(to);
      };
      go(start);
      const frames = buildGraphFrames("dfs", edges, start);
      expect(last(frames).order).toEqual(order);
      expect(last(frames).structure).toEqual([]);
    }
  });

  it("Dijkstra's distances match Bellman-Ford", () => {
    for (const edges of GRAPHS("dijkstra")) {
      const nodes = graphNodes(edges);
      for (const start of nodes) {
        const dist = new Map(nodes.map((n) => [n, Infinity]));
        dist.set(start, 0);
        for (let round = 0; round < nodes.length; round++) {
          for (const e of edges) {
            const w = e.weight!;
            if (dist.get(e.from)! + w < dist.get(e.to)!) dist.set(e.to, dist.get(e.from)! + w);
            if (dist.get(e.to)! + w < dist.get(e.from)!) dist.set(e.from, dist.get(e.to)! + w);
          }
        }
        const end = last(buildGraphFrames("dijkstra", edges, start));
        expect(end.result).toBe(nodes.map((n) => `${n} ${dist.get(n) === Infinity ? "∞" : dist.get(n)}`).join(", "));
        // Exactly one shortest-path edge reaches every node except the start.
        const reached = nodes.filter((n) => n !== start && dist.get(n) !== Infinity).length;
        expect(end.edges.filter((e) => e.status === "tree")).toHaveLength(reached);
      }
    }
  });

  it("topological sort puts every arrow forward, or reports a cycle", () => {
    const cyclic = parseEdges("topological-sort", "A>B, B>C, C>A, C>D");
    expect(cyclic.ok).toBe(true);
    const cases = [...GRAPHS("topological-sort"), cyclic.ok ? cyclic.edges : []];
    for (const edges of cases) {
      const end = last(buildGraphFrames("topological-sort", edges, "A"));
      // A plain DFS cycle check to compare against.
      const adj = adjacency(edges, true);
      const state = new Map<string, number>();
      const hasCycle = (id: string): boolean => {
        state.set(id, 1);
        for (const { to } of adj.get(id)!) {
          if (state.get(to) === 1 || (!state.has(to) && hasCycle(to))) return true;
        }
        state.set(id, 2);
        return false;
      };
      const cycle = graphNodes(edges).some((n) => !state.has(n) && hasCycle(n));
      expect(end.result === "cycle").toBe(cycle);
      if (!cycle) {
        expect(end.order).toHaveLength(graphNodes(edges).length);
        for (const e of edges) expect(end.order.indexOf(e.from)).toBeLessThan(end.order.indexOf(e.to));
      }
    }
  });

  it("random graphs parse back and frames stay well formed", () => {
    for (const { key, pseudocode } of GRAPH_OP_LIST) {
      for (let i = 0; i < 100; i++) {
        const { edges, start } = randomGraphInput(key);
        const text = formatEdges(key, edges);
        const again = parseEdges(key, text);
        expect(again.ok, `${key}: ${text}`).toBe(true);
        if (again.ok) expect(again.edges).toEqual(edges);
        for (const f of buildGraphFrames(key, edges, start)) {
          expect(pseudocode[f.line], `${key} line ${f.line}`).toBeDefined();
          expect(f.edges.filter((e) => e.status === "checking").length).toBeLessThanOrEqual(1);
          expect(`${f.caption} ${f.note}`).not.toMatch(/undefined|NaN|Infinity/);
        }
      }
    }
  });

  it("parses friendly edge text and rejects mistakes", () => {
    const ok = parseEdges("dijkstra", "a-b:4; B - C : 2\nc->d");
    expect(ok).toEqual({
      ok: true,
      edges: [
        { from: "A", to: "B", weight: 4 },
        { from: "B", to: "C", weight: 2 },
        { from: "C", to: "D", weight: 1 },
      ],
    });
    expect(parseEdges("bfs", "A-A").ok).toBe(false);
    expect(parseEdges("bfs", "A-B, B-A").ok).toBe(false);
    expect(parseEdges("topological-sort", "A>B, B>A").ok).toBe(true);
    expect(parseEdges("bfs", "A-Z").ok).toBe(false);
    expect(parseEdges("dijkstra", "A-B:50").ok).toBe(false);
    expect(graphInputOrDefault("bfs", "A-B,B-C", "Q")).toEqual({
      edges: [
        { from: "A", to: "B", weight: null },
        { from: "B", to: "C", weight: null },
      ],
      start: "A",
    });
  });
});
