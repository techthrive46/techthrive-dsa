import type { HashKey } from "@/lib/hashing";
import type { CodeSet } from "@/lib/code/types";

export const HASHING_CODE: Record<HashKey, CodeSet> = {
  chaining: {
    cpp: `
0|vector<list<int>> insertAll(const vector<int>& keys, int m) {
1|  vector<list<int>> table(m);
2|  for (int key : keys) {
3|    int i = key % m;
4,5|    table[i].push_back(key);  // empty or not, it joins the chain
 |  }
6|  return table;
 |}`,
    java: `
0|static List<List<Integer>> insertAll(int[] keys, int m) {
1|  List<List<Integer>> table = new ArrayList<>();
1|  for (int i = 0; i < m; i++) table.add(new LinkedList<>());
2|  for (int key : keys) {
3|    int i = key % m;
4,5|    table.get(i).add(key);  // empty or not, it joins the chain
 |  }
6|  return table;
 |}`,
    python: `
0|def insert_all(keys, m):
1|    table = [[] for _ in range(m)]
2|    for key in keys:
3|        i = key % m
4,5|        table[i].append(key)  # empty or not, it joins the chain
6|    return table`,
  },
  "linear-probing": {
    cpp: `
0|vector<int> insertAll(const vector<int>& keys, int m) {
1|  vector<int> table(m, -1);  // -1 means empty
2|  for (int key : keys) {
3|    int i = key % m;
4|    while (table[i] != -1)
5|      i = (i + 1) % m;
6|    table[i] = key;
 |  }
7|  return table;
 |}`,
    java: `
0|static int[] insertAll(int[] keys, int m) {
1|  int[] table = new int[m];
1|  Arrays.fill(table, -1);  // -1 means empty
2|  for (int key : keys) {
3|    int i = key % m;
4|    while (table[i] != -1)
5|      i = (i + 1) % m;
6|    table[i] = key;
 |  }
7|  return table;
 |}`,
    python: `
0|def insert_all(keys, m):
1|    table = [None] * m
2|    for key in keys:
3|        i = key % m
4|        while table[i] is not None:
5|            i = (i + 1) % m
6|        table[i] = key
7|    return table`,
  },
  "two-sum": {
    cpp: `
0|vector<int> twoSum(const vector<int>& a, int target) {
1|  unordered_map<int, int> seen;  // value -> index
2|  for (int i = 0; i < a.size(); i++) {
3|    int need = target - a[i];
4|    if (seen.count(need)) return {seen[need], i};
5|    seen[a[i]] = i;
 |  }
6|  return {};
 |}`,
    java: `
0|static int[] twoSum(int[] a, int target) {
1|  Map<Integer, Integer> seen = new HashMap<>();  // value -> index
2|  for (int i = 0; i < a.length; i++) {
3|    int need = target - a[i];
4|    if (seen.containsKey(need)) return new int[] {seen.get(need), i};
5|    seen.put(a[i], i);
 |  }
6|  return new int[0];
 |}`,
    python: `
0|def two_sum(a, target):
1|    seen = {}  # value -> index
2|    for i, x in enumerate(a):
3|        need = target - x
4|        if need in seen:
4|            return seen[need], i
5|        seen[x] = i
6|    return None`,
  },
  frequency: {
    cpp: `
0|int mostFrequent(const vector<int>& a) {
1|  unordered_map<int, int> count;
2|  for (int x : a) {
3,4|    count[x]++;  // a missing key starts at 0
 |  }
5|  int best = a[0];
5|  for (int x : a)
5|    if (count[x] > count[best]) best = x;
6|  return best;
 |}`,
    java: `
0|static int mostFrequent(int[] a) {
1|  Map<Integer, Integer> count = new HashMap<>();
2|  for (int x : a) {
3|    if (count.containsKey(x)) count.put(x, count.get(x) + 1);
4|    else count.put(x, 1);
 |  }
5|  int best = a[0];
5|  for (int x : a)
5|    if (count.get(x) > count.get(best)) best = x;
6|  return best;
 |}`,
    python: `
0|def most_frequent(a):
1|    count = {}
2|    for x in a:
3|        if x in count:
3|            count[x] += 1
4|        else:
4|            count[x] = 1
5|    best = a[0]
5|    for x in a:
5|        if count[x] > count[best]:
5|            best = x
6|    return best`,
  },
};
