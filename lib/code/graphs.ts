import type { GraphKey } from "@/lib/graphs";
import type { CodeSet } from "@/lib/code/types";

export const GRAPHS_CODE: Record<GraphKey, CodeSet> = {
  bfs: {
    cpp: `
0|vector<int> bfs(const vector<vector<int>>& adj, int start) {
1|  vector<bool> visited(adj.size(), false);
1|  queue<int> q;
1|  q.push(start);
1|  visited[start] = true;
 |  vector<int> order;
2|  while (!q.empty()) {
3|    int node = q.front(); q.pop();
3|    order.push_back(node);
4|    for (int next : adj[node]) {
5|      if (!visited[next]) {
6|        visited[next] = true;
6|        q.push(next);
 |      }
 |    }
 |  }
7|  return order;
 |}`,
    java: `
0|static List<Integer> bfs(List<List<Integer>> adj, int start) {
1|  boolean[] visited = new boolean[adj.size()];
1|  Deque<Integer> queue = new ArrayDeque<>();
1|  queue.add(start);
1|  visited[start] = true;
 |  List<Integer> order = new ArrayList<>();
2|  while (!queue.isEmpty()) {
3|    int node = queue.poll();
3|    order.add(node);
4|    for (int next : adj.get(node)) {
5|      if (!visited[next]) {
6|        visited[next] = true;
6|        queue.add(next);
 |      }
 |    }
 |  }
7|  return order;
 |}`,
    python: `
 |from collections import deque
 |
0|def bfs(adj, start):
1|    visited = {start}
1|    queue = deque([start])
 |    order = []
2|    while queue:
3|        node = queue.popleft()
3|        order.append(node)
4|        for nxt in adj[node]:
5|            if nxt not in visited:
6|                visited.add(nxt)
6|                queue.append(nxt)
7|    return order`,
  },
  dfs: {
    cpp: `
 |vector<bool> visited;
 |vector<int> order;
 |
0|void dfs(const vector<vector<int>>& adj, int node) {
1|  visited[node] = true;
1|  order.push_back(node);
2|  for (int next : adj[node]) {
3|    if (!visited[next])
4|      dfs(adj, next);
 |  }
5|}  // back to the caller`,
    java: `
 |static boolean[] visited;
 |static List<Integer> order = new ArrayList<>();
 |
0|static void dfs(List<List<Integer>> adj, int node) {
1|  visited[node] = true;
1|  order.add(node);
2|  for (int next : adj.get(node)) {
3|    if (!visited[next])
4|      dfs(adj, next);
 |  }
5|}  // back to the caller`,
    python: `
0|def dfs(adj, node, visited, order):
1|    visited.add(node)
1|    order.append(node)
2|    for nxt in adj[node]:
3|        if nxt not in visited:
4|            dfs(adj, nxt, visited, order)
5|    return  # back to the caller`,
  },
  dijkstra: {
    cpp: `
0|vector<int> dijkstra(const vector<vector<pair<int, int>>>& adj, int start) {
1|  vector<int> dist(adj.size(), INT_MAX);
1|  vector<bool> settled(adj.size(), false);
1|  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
1|  dist[start] = 0;
1|  pq.push({0, start});
2|  while (!pq.empty()) {
3|    auto [d, node] = pq.top();
3|    pq.pop();
4|    if (settled[node]) continue;
5|    settled[node] = true;
6|    for (auto [next, w] : adj[node]) {
7|      if (d + w < dist[next]) {
8|        dist[next] = d + w;
8|        pq.push({dist[next], next});
 |      }
 |    }
 |  }
9|  return dist;
 |}`,
    java: `
0|static int[] dijkstra(List<List<int[]>> adj, int start) {
1|  int[] dist = new int[adj.size()];
1|  Arrays.fill(dist, Integer.MAX_VALUE);
1|  boolean[] settled = new boolean[adj.size()];
1|  PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[0] - y[0]);
1|  dist[start] = 0;
1|  pq.add(new int[] {0, start});
2|  while (!pq.isEmpty()) {
3|    int[] top = pq.poll();
3|    int d = top[0], node = top[1];
4|    if (settled[node]) continue;
5|    settled[node] = true;
6|    for (int[] edge : adj.get(node)) {
6|      int next = edge[0], w = edge[1];
7|      if (d + w < dist[next]) {
8|        dist[next] = d + w;
8|        pq.add(new int[] {dist[next], next});
 |      }
 |    }
 |  }
9|  return dist;
 |}`,
    python: `
 |import heapq
 |
0|def dijkstra(adj, start):
1|    dist = {v: float("inf") for v in adj}
1|    dist[start] = 0
1|    settled = set()
1|    pq = [(0, start)]
2|    while pq:
3|        d, node = heapq.heappop(pq)
4|        if node in settled:
4|            continue
5|        settled.add(node)
6|        for nxt, w in adj[node]:
7|            if d + w < dist[nxt]:
8|                dist[nxt] = d + w
8|                heapq.heappush(pq, (dist[nxt], nxt))
9|    return dist`,
  },
  "topological-sort": {
    cpp: `
0|vector<int> topoSort(const vector<vector<int>>& adj) {
 |  int n = adj.size();
1|  vector<int> indegree(n, 0);
1|  for (int u = 0; u < n; u++)
1|    for (int v : adj[u]) indegree[v]++;
2|  queue<int> q;
2|  for (int v = 0; v < n; v++)
2|    if (indegree[v] == 0) q.push(v);
 |  vector<int> order;
3|  while (!q.empty()) {
4|    int node = q.front(); q.pop();
4|    order.push_back(node);
5|    for (int next : adj[node]) {
6|      indegree[next]--;
7|      if (indegree[next] == 0) q.push(next);
 |    }
 |  }
8|  if (order.size() < n) return {};  // there's a cycle
9|  return order;
 |}`,
    java: `
0|static List<Integer> topoSort(List<List<Integer>> adj) {
 |  int n = adj.size();
1|  int[] indegree = new int[n];
1|  for (List<Integer> out : adj)
1|    for (int v : out) indegree[v]++;
2|  Deque<Integer> queue = new ArrayDeque<>();
2|  for (int v = 0; v < n; v++)
2|    if (indegree[v] == 0) queue.add(v);
 |  List<Integer> order = new ArrayList<>();
3|  while (!queue.isEmpty()) {
4|    int node = queue.poll();
4|    order.add(node);
5|    for (int next : adj.get(node)) {
6|      indegree[next]--;
7|      if (indegree[next] == 0) queue.add(next);
 |    }
 |  }
8|  if (order.size() < n) return List.of();  // there's a cycle
9|  return order;
 |}`,
    python: `
 |from collections import deque
 |
0|def topo_sort(adj):
1|    indegree = {v: 0 for v in adj}
1|    for u in adj:
1|        for v in adj[u]:
1|            indegree[v] += 1
2|    queue = deque(v for v in adj if indegree[v] == 0)
 |    order = []
3|    while queue:
4|        node = queue.popleft()
4|        order.append(node)
5|        for nxt in adj[node]:
6|            indegree[nxt] -= 1
7|            if indegree[nxt] == 0:
7|                queue.append(nxt)
8|    if len(order) < len(adj):
8|        return None  # there's a cycle
9|    return order`,
  },
};
