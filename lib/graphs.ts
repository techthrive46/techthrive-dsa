export type GraphKey = "bfs" | "dfs" | "dijkstra" | "topological-sort";

/** queued: waiting in the queue / on the call stack. visited: finished. */
export type NodeStatus = "idle" | "queued" | "current" | "visited";

/** tree: the edge that reached a node (BFS/DFS tree, shortest path). used: removed by Kahn's algorithm. */
export type EdgeStatus = "idle" | "checking" | "tree" | "used";

export type GraphNode = { id: string; status: NodeStatus; badge: string | null };

export type GraphEdge = { id: number; from: string; to: string; weight: number | null; status: EdgeStatus };

export type EdgeInput = { from: string; to: string; weight: number | null };

export type GraphFrame = {
  /** Alphabetical, which is also the drawing order around the circle. */
  nodes: GraphNode[];
  edges: GraphEdge[];
  directed: boolean;
  /** The queue, call stack or priority queue. Front (or bottom) first. */
  structure: string[];
  /** Visit order, settle order or topological order so far. */
  order: string[];
  current: string | null;
  caption: string;
  note: string;
  line: number;
  /** Edges examined. */
  steps: number;
  result: string | null;
};

export type GraphMeta = {
  key: GraphKey;
  name: string;
  time: string;
  space: string;
  blurb: string;
  pseudocode: string[];
  directed: boolean;
  weighted: boolean;
  needsStart: boolean;
  structureLabel: string;
  orderLabel: string;
  badgeLabel: string;
  defaultEdges: EdgeInput[];
  defaultStart: string;
  hint: string;
};

export const GRAPH_LIMITS = { maxNodes: 8, minEdges: 1, maxEdges: 14, minWeight: 1, maxWeight: 20 };
export const NODE_NAMES = "ABCDEFGH";

const e = (text: string): EdgeInput[] =>
  text.split(", ").map((t) => {
    const [, from, , to, w] = /^([A-H])([->])([A-H])(?::(\d+))?$/.exec(t)!;
    return { from: from!, to: to!, weight: w ? Number(w) : null };
  });

const UNDIRECTED_DEFAULT = e("A-B, A-C, B-D, C-D, C-E, D-F, E-F");

export const GRAPH_OPS: Record<GraphKey, GraphMeta> = {
  bfs: {
    key: "bfs",
    name: "Breadth-First Search",
    time: "O(V + E)",
    space: "O(V)",
    blurb:
      "BFS explores a graph in rings: first the start, then everything one edge away, then two edges away, and so on. A queue makes that happen, because nodes come out in the order they went in. In a graph without weights, the ring a node is found in is its shortest distance from the start.",
    pseudocode: [
      "bfs(graph, start)",
      "  queue = [start], visited = {start}",
      "  while queue is not empty",
      "    node = queue.popFront()",
      "    for each neighbor of node",
      "      if neighbor not in visited",
      "        visited.add(neighbor); queue.push(neighbor)",
      "  return the visit order",
    ],
    directed: false,
    weighted: false,
    needsStart: true,
    structureLabel: "queue (front first)",
    orderLabel: "visit order",
    badgeLabel: "distance",
    defaultEdges: UNDIRECTED_DEFAULT,
    defaultStart: "A",
    hint: "Neighbors are checked in alphabetical order.",
  },
  dfs: {
    key: "dfs",
    name: "Depth-First Search",
    time: "O(V + E)",
    space: "O(V)",
    blurb:
      "DFS follows one path as deep as it can go, and only when it's stuck does it back up to try the next branch. Recursion does the bookkeeping: the call stack remembers the way back. It's the base of cycle detection, connected components, and solving mazes and puzzles.",
    pseudocode: [
      "dfs(node)",
      "  visited.add(node)",
      "  for each neighbor of node",
      "    if neighbor not in visited",
      "      dfs(neighbor)",
      "  return to the caller",
    ],
    directed: false,
    weighted: false,
    needsStart: true,
    structureLabel: "call stack (bottom first)",
    orderLabel: "visit order",
    badgeLabel: "visit number",
    defaultEdges: UNDIRECTED_DEFAULT,
    defaultStart: "A",
    hint: "Neighbors are checked in alphabetical order.",
  },
  dijkstra: {
    key: "dijkstra",
    name: "Dijkstra's Shortest Path",
    time: "O((V + E) log V)",
    space: "O(V)",
    blurb:
      "Dijkstra finds the cheapest route from the start to every node when edges have weights. A priority queue always hands back the closest node not yet settled. Its distance is final, because any other route would have to go through a node that's already further away. Then it tries to improve each neighbor's distance through it.",
    pseudocode: [
      "dijkstra(graph, start)",
      "  dist[start] = 0, others = ∞; pq = [(0, start)]",
      "  while pq is not empty",
      "    (d, node) = pq.popMin()",
      "    if node is settled: skip",
      "    settle node",
      "    for each (neighbor, w) of node",
      "      if d + w < dist[neighbor]",
      "        dist[neighbor] = d + w; pq.push(...)",
      "  return dist",
    ],
    directed: false,
    weighted: true,
    needsStart: true,
    structureLabel: "priority queue (closest first)",
    orderLabel: "settled",
    badgeLabel: "distance",
    defaultEdges: e("A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2, D-F:6, E-F:3"),
    defaultStart: "A",
    hint: "Weights 1–20, written A-B:4. Dijkstra needs weights that aren't negative.",
  },
  "topological-sort": {
    key: "topological-sort",
    name: "Topological Sort",
    time: "O(V + E)",
    space: "O(V)",
    blurb:
      "Put tasks in an order where every task comes after the ones it depends on, like courses and their prerequisites. Kahn's algorithm counts the arrows coming into each node, starts with nodes that have none, and removes their arrows as it places them. If some nodes never get free, the graph has a cycle and no order exists.",
    pseudocode: [
      "topoSort(graph)",
      "  indegree[v] = arrows coming into v",
      "  queue = nodes with indegree 0",
      "  while queue is not empty",
      "    node = queue.popFront(); order.add(node)",
      "    for each arrow node → next",
      "      indegree[next]--",
      "      if indegree[next] == 0: queue.push(next)",
      "  if order is missing nodes: there's a cycle",
      "  return order",
    ],
    directed: true,
    weighted: false,
    needsStart: false,
    structureLabel: "queue (front first)",
    orderLabel: "topological order",
    badgeLabel: "in-degree",
    defaultEdges: e("A>C, B>C, B>D, C>E, D>F, E>F"),
    defaultStart: "A",
    hint: "Arrows written A>B mean A must come before B. Add a loop like E>B to see a cycle.",
  },
};

export const GRAPH_OP_LIST = Object.values(GRAPH_OPS);

/* ---------------- Input ---------------- */

export type EdgesResult = { ok: true; edges: EdgeInput[] } | { ok: false; error: string };

export function parseEdges(key: GraphKey, text: string): EdgesResult {
  const { directed, weighted } = GRAPH_OPS[key];
  const { minEdges, maxEdges, minWeight, maxWeight } = GRAPH_LIMITS;
  const example = directed ? "A>B" : weighted ? "A-B:4" : "A-B";
  const tokens = text
    .split(/[,;\n]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length < minEdges || tokens.length > maxEdges) {
    return { ok: false, error: `Enter ${minEdges}–${maxEdges} edges, like ${example}.` };
  }
  const edges: EdgeInput[] = [];
  const seen = new Set<string>();
  for (const token of tokens) {
    const m = /^([a-h])\s*(?:-|->|>|→)\s*([a-h])\s*(?::\s*(\d+))?$/i.exec(token);
    if (!m) return { ok: false, error: `"${token}" isn't an edge. Write edges like ${example}, using nodes A to H.` };
    const [from, to] = [m[1]!.toUpperCase(), m[2]!.toUpperCase()];
    if (from === to) return { ok: false, error: `${from} can't have an edge to itself.` };
    const id = directed ? `${from}>${to}` : [from, to].sort().join("-");
    if (seen.has(id)) return { ok: false, error: `The edge ${from}-${to} is listed twice.` };
    seen.add(id);
    let weight: number | null = null;
    if (weighted) {
      weight = m[3] === undefined ? 1 : Number(m[3]);
      if (weight < minWeight || weight > maxWeight) {
        return { ok: false, error: `Weights must be from ${minWeight} to ${maxWeight}.` };
      }
    }
    edges.push({ from, to, weight });
  }
  return { ok: true, edges };
}

/** The nodes an edge list uses, in alphabetical order. */
export function graphNodes(edges: EdgeInput[]): string[] {
  return [...new Set(edges.flatMap((x) => [x.from, x.to]))].sort();
}

export function formatEdges(key: GraphKey, edges: EdgeInput[], forUrl = false): string {
  const { directed, weighted } = GRAPH_OPS[key];
  return edges
    .map((x) => `${x.from}${directed ? ">" : "-"}${x.to}${weighted ? `:${x.weight}` : ""}`)
    .join(forUrl ? "," : ", ");
}

/** Returns the start node in capitals, or an error when it isn't in the graph. */
export function parseStart(text: string, edges: EdgeInput[]): { ok: true; start: string } | { ok: false; error: string } {
  const start = text.trim().toUpperCase();
  const nodes = graphNodes(edges);
  if (!nodes.includes(start)) return { ok: false, error: `Start must be one of the nodes: ${nodes.join(", ")}.` };
  return { ok: true, start };
}

/** Input from a shared link: anything missing or invalid falls back to the default run. */
export function graphInputOrDefault(key: GraphKey, edgesText?: string | null, startText?: string | null) {
  const meta = GRAPH_OPS[key];
  const parsed = edgesText ? parseEdges(key, edgesText) : null;
  const edges = parsed?.ok ? parsed.edges : meta.defaultEdges;
  const nodes = graphNodes(edges);
  const wanted = (startText ?? meta.defaultStart).trim().toUpperCase();
  return { edges, start: nodes.includes(wanted) ? wanted : nodes[0]! };
}

/* ---------------- Frames ---------------- */

export function buildGraphFrames(key: GraphKey, edgeInput: EdgeInput[], start: string): GraphFrame[] {
  const meta = GRAPH_OPS[key];
  const frames: GraphFrame[] = [];
  const nodes: GraphNode[] = graphNodes(edgeInput).map((id) => ({ id, status: "idle", badge: null }));
  const edges: GraphEdge[] = edgeInput.map((x, id) => ({ id, ...x, status: "idle" }));
  let structure: string[] = [];
  const order: string[] = [];
  let current: string | null = null;
  let steps = 0;
  let result: string | null = null;

  const node = (id: string) => nodes.find((n) => n.id === id)!;
  const push = (caption: string, note: string, line: number) => {
    frames.push({
      nodes: nodes.map((n) => ({ ...n })),
      edges: edges.map((x) => ({ ...x })),
      directed: meta.directed,
      structure: [...structure],
      order: [...order],
      current,
      caption,
      note,
      line,
      steps,
      result,
    });
  };
  /** Neighbors in alphabetical order, with the edge that leads to each. */
  const neighbors = (id: string) =>
    edges
      .flatMap((x) =>
        x.from === id ? [{ to: x.to, edge: x }] : !meta.directed && x.to === id ? [{ to: x.from, edge: x }] : [],
      )
      .sort((a, b) => a.to.localeCompare(b.to));
  /** Shows an edge being examined for one frame, then leaves it as `after`. */
  const examine = (edge: GraphEdge, after: EdgeStatus, caption: string, note: string, line: number) => {
    edge.status = "checking";
    steps++;
    push(caption, note, line);
    edge.status = after;
  };
  const list = (ids: string[]) => (ids.length ? ids.join(", ") : "empty");

  if (key === "bfs") {
    push(`BFS from ${start}`, "visit the graph ring by ring", 0);
    const visited = new Set([start]);
    const dist = new Map([[start, 0]]);
    structure = [start];
    node(start).status = "queued";
    node(start).badge = "0";
    push(`Put ${start} in the queue`, `${start} is at distance 0`, 1);
    while (structure.length) {
      const id = structure.shift()!;
      current = id;
      node(id).status = "current";
      order.push(id);
      push(`Take ${id} from the front of the queue`, `queue: ${list(structure)}`, 3);
      for (const { to, edge } of neighbors(id)) {
        if (visited.has(to)) {
          examine(edge, edge.status, `${to} was already seen, skip it`, `checking ${id}-${to}`, 5);
          continue;
        }
        visited.add(to);
        dist.set(to, dist.get(id)! + 1);
        node(to).status = "queued";
        node(to).badge = String(dist.get(to));
        structure.push(to);
        examine(edge, "tree", `${to} is new, add it to the queue`, `distance ${dist.get(to)}`, 6);
      }
      node(id).status = "visited";
    }
    current = null;
    result = order.join(" → ");
    const missed = nodes.filter((n) => !visited.has(n.id)).map((n) => n.id);
    push(
      `BFS order: ${order.join(", ")}`,
      missed.length ? `${missed.join(", ")} can't be reached from ${start}` : "every node was reached",
      7,
    );
    return frames;
  }

  if (key === "dfs") {
    push(`DFS from ${start}`, "go as deep as possible, then back up", 0);
    const visited = new Set<string>();
    const dfs = (id: string) => {
      if (current) node(current).status = "queued";
      structure.push(id);
      visited.add(id);
      order.push(id);
      current = id;
      node(id).status = "current";
      node(id).badge = String(order.length);
      push(`Visit ${id}`, `call stack: ${structure.join(" → ")}`, 1);
      for (const { to, edge } of neighbors(id)) {
        if (visited.has(to)) {
          examine(edge, edge.status, `${to} is already visited, skip it`, `checking ${id}-${to}`, 3);
          continue;
        }
        examine(edge, "tree", `${to} isn't visited yet, go deeper`, `call dfs(${to})`, 4);
        dfs(to);
        current = id;
        node(id).status = "current";
        push(`Back at ${id}`, "try its next neighbor", 2);
      }
      node(id).status = "visited";
      structure.pop();
      push(
        `${id} has nothing left to explore`,
        structure.length ? `return to ${structure.at(-1)}` : "the call stack is empty",
        5,
      );
    };
    dfs(start);
    current = null;
    result = order.join(" → ");
    const missed = nodes.filter((n) => !visited.has(n.id)).map((n) => n.id);
    push(
      `DFS order: ${order.join(", ")}`,
      missed.length ? `${missed.join(", ")} can't be reached from ${start}` : "every node was reached",
      5,
    );
    return frames;
  }

  if (key === "dijkstra") {
    const dist = new Map(nodes.map((n) => [n.id, Infinity]));
    const reachedBy = new Map<string, GraphEdge>();
    const settled = new Set<string>();
    let pq: { id: string; d: number }[] = [];
    const show = (d: number) => (d === Infinity ? "∞" : String(d));
    const sortPq = () => {
      pq.sort((a, b) => a.d - b.d || a.id.localeCompare(b.id));
      structure = pq.map((x) => `${x.id}:${x.d}`);
    };

    push(`Shortest paths from ${start}`, "always settle the closest node next", 0);
    dist.set(start, 0);
    for (const n of nodes) n.badge = show(dist.get(n.id)!);
    node(start).status = "queued";
    pq = [{ id: start, d: 0 }];
    sortPq();
    push(`dist[${start}] = 0, every other node ∞`, `push (0, ${start}) into the priority queue`, 1);

    while (pq.length) {
      const { id, d } = pq.shift()!;
      sortPq();
      current = id;
      if (settled.has(id)) {
        push(`${id}:${d} is out of date, skip it`, `${id} was already settled at ${dist.get(id)}`, 4);
        continue;
      }
      node(id).status = "current";
      push(`Take ${id}, the closest at ${d}`, `queue: ${list(structure)}`, 3);
      settled.add(id);
      order.push(id);
      push(`Settle ${id}`, `no route to ${id} can be shorter than ${d}`, 5);
      for (const { to, edge } of neighbors(id)) {
        const w = edge.weight!;
        const nd = d + w;
        const old = dist.get(to)!;
        if (nd >= old) {
          examine(edge, edge.status, `${d} + ${w} = ${nd}, not shorter than ${show(old)}`, `${to} keeps ${show(old)}`, 7);
          continue;
        }
        const previous = reachedBy.get(to);
        if (previous) previous.status = "idle";
        reachedBy.set(to, edge);
        dist.set(to, nd);
        node(to).badge = String(nd);
        node(to).status = "queued";
        pq.push({ id: to, d: nd });
        sortPq();
        examine(edge, "tree", `${d} + ${w} = ${nd} < ${show(old)}, update ${to}`, `dist[${to}] = ${nd}`, 8);
      }
      node(id).status = "visited";
    }
    current = null;
    result = nodes.map((n) => `${n.id} ${show(dist.get(n.id)!)}`).join(", ");
    const missed = nodes.filter((n) => dist.get(n.id) === Infinity).map((n) => n.id);
    push(
      "Every distance is final",
      missed.length ? `${missed.join(", ")} can't be reached, so stays ∞` : result,
      9,
    );
    return frames;
  }

  // topological-sort (Kahn's algorithm)
  const indegree = new Map(nodes.map((n) => [n.id, 0]));
  for (const x of edges) indegree.set(x.to, indegree.get(x.to)! + 1);
  const badge = (id: string) => (node(id).badge = `in ${indegree.get(id)}`);
  push("Order the nodes so every arrow points forward", "Kahn's algorithm", 0);
  for (const n of nodes) badge(n.id);
  push("Count the arrows coming into each node", nodes.map((n) => `${n.id}: ${indegree.get(n.id)}`).join(", "), 1);
  structure = nodes.filter((n) => indegree.get(n.id) === 0).map((n) => n.id);
  for (const id of structure) node(id).status = "queued";
  push(
    structure.length ? `Start with ${list(structure)}` : "No node has in-degree 0",
    structure.length ? "nothing has to come before them" : "every node waits on another, so there's a cycle",
    2,
  );
  while (structure.length) {
    const id = structure.shift()!;
    current = id;
    node(id).status = "current";
    order.push(id);
    push(`Take ${id}, add it to the order`, `order: ${order.join(", ")}`, 4);
    for (const { to, edge } of neighbors(id)) {
      indegree.set(to, indegree.get(to)! - 1);
      badge(to);
      if (indegree.get(to) === 0) {
        node(to).status = "queued";
        structure.push(to);
        examine(edge, "used", `Remove ${id} → ${to}, ${to} is ready`, `in-degree of ${to} is 0, add it to the queue`, 7);
      } else {
        examine(edge, "used", `Remove ${id} → ${to}`, `in-degree of ${to} drops to ${indegree.get(to)}`, 6);
      }
    }
    node(id).status = "visited";
  }
  current = null;
  if (order.length < nodes.length) {
    const stuck = nodes.filter((n) => !order.includes(n.id)).map((n) => n.id);
    result = "cycle";
    push(`Only ${order.length} of ${nodes.length} nodes were placed`, `${stuck.join(", ")} wait on each other in a cycle`, 8);
    return frames;
  }
  result = order.join(" → ");
  push(`Topological order: ${order.join(", ")}`, "every arrow points forward in this order", 9);
  return frames;
}

/* ---------------- Random input ---------------- */

export function randomGraphInput(key: GraphKey): { edges: EdgeInput[]; start: string } {
  const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
  const { directed, weighted } = GRAPH_OPS[key];
  const n = int(5, 7);
  const names = [...NODE_NAMES.slice(0, n)];
  // A random order, so arrows in a DAG don't always point from A towards H.
  const rank = [...names].sort(() => Math.random() - 0.5);
  const seen = new Set<string>();
  const edges: EdgeInput[] = [];
  const add = (a: string, b: string) => {
    const [from, to] = directed && rank.indexOf(a) > rank.indexOf(b) ? [b, a] : [a, b];
    const id = directed ? `${from}>${to}` : [from, to].sort().join("-");
    if (from === to || seen.has(id)) return;
    seen.add(id);
    edges.push({ from, to, weight: weighted ? int(1, 9) : null });
  };
  // A spanning tree keeps every node reachable, then a few extra edges make cycles.
  for (let i = 1; i < n; i++) add(names[int(0, i - 1)]!, names[i]!);
  for (let extra = int(1, 3); extra > 0; extra--) add(names[int(0, n - 1)]!, names[int(0, n - 1)]!);
  edges.sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
  return { edges, start: names[0]! };
}
