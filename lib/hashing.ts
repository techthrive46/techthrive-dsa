import { parseIntList, type IntListLimits } from "@/lib/inputs";

export type HashKey = "chaining" | "linear-probing" | "two-sum" | "frequency";

export type EntryStatus = "idle" | "new" | "hit" | "collision";

/** A key in a bucket, or a key → value pair in a map. */
export type HashEntry = { id: number; key: number; value: number | null; status: EntryStatus };

export type BucketMark = "idle" | "target" | "probe" | "taken";

export type HashBucket = { index: number; entries: HashEntry[]; mark: BucketMark };

export type InputStatus = "idle" | "active" | "done" | "found";

export type HashFrame = {
  /** The keys or array being processed, left to right. */
  input: { id: number; value: number; status: InputStatus }[];
  current: number | null;
  /** The hash worked out this step, e.g. "17 % 7 = 3". */
  hash: string | null;
  /** Buckets (chaining) or slots (probing); empty for the map problems. */
  table: HashBucket[];
  /** Key → value pairs, in the order they were added (two sum, frequency). */
  map: HashEntry[];
  vars: { label: string; value: string }[];
  caption: string;
  note: string;
  line: number;
  /** Collisions, probes or map lookups, depending on the problem. */
  steps: number;
  result: string | null;
};

export type HashParam = { key: string; label: string; min: number; max: number };

export type HashMeta = {
  key: HashKey;
  name: string;
  time: string;
  space: string;
  blurb: string;
  pseudocode: string[];
  view: "chain" | "slots" | "map";
  /** What the map stores, e.g. "value → index". */
  mapLabel: string;
  stepsLabel: string;
  limits: IntListLimits;
  defaultValues: number[];
  defaultArgs: number[];
  hint: string;
};

const TABLE_LIMITS: IntListLimits = { minSize: 3, maxSize: 10, minValue: 1, maxValue: 99, unique: true };

export const HASH_OPS: Record<HashKey, HashMeta> = {
  chaining: {
    key: "chaining",
    name: "Separate Chaining",
    time: "O(1) average",
    space: "O(n + m)",
    blurb:
      "A hash function turns a key into a bucket number, here key % m. When two keys land in the same bucket, that's a collision, and chaining handles it by keeping a small linked list in each bucket. With a decent hash and enough buckets, chains stay short and lookups stay O(1) on average.",
    pseudocode: [
      "insertAll(keys, m)",
      "  table = m empty buckets",
      "  for key in keys",
      "    i = key % m",
      "    if table[i] is empty: table[i] = [key]",
      "    else: add key to the chain in table[i]",
      "  return table",
    ],
    view: "chain",
    mapLabel: "",
    stepsLabel: "Collisions",
    limits: TABLE_LIMITS,
    defaultValues: [15, 11, 27, 8, 12, 22, 4],
    defaultArgs: [7],
    hint: "Unique keys. Try keys that share a remainder, like 3, 10 and 17 with size 7.",
  },
  "linear-probing": {
    key: "linear-probing",
    name: "Linear Probing",
    time: "O(1) average",
    space: "O(m)",
    blurb:
      "Open addressing keeps every key inside the table itself, one key per slot. If a key's slot is taken, it tries the next slot, and the next, wrapping around at the end, until it finds a free one. Simple and cache friendly, but keys tend to bunch up into clusters as the table fills.",
    pseudocode: [
      "insertAll(keys, m)",
      "  table = m empty slots",
      "  for key in keys",
      "    i = key % m",
      "    while table[i] is taken",
      "      i = (i + 1) % m",
      "    table[i] = key",
      "  return table",
    ],
    view: "slots",
    mapLabel: "",
    stepsLabel: "Probes",
    limits: TABLE_LIMITS,
    defaultValues: [15, 11, 27, 8, 12, 22, 4],
    defaultArgs: [10],
    hint: "Unique keys. The table needs at least one slot per key.",
  },
  "two-sum": {
    key: "two-sum",
    name: "Two Sum With a Hash Map",
    time: "O(n)",
    space: "O(n)",
    blurb:
      "Walk the array once. For each value, work out the partner it needs (target minus the value) and ask the map whether that partner has been seen. The map answers in O(1), so the whole search is one pass instead of checking every pair. If the partner isn't there, remember this value and its index.",
    pseudocode: [
      "twoSum(a, target)",
      "  seen = empty map   (value → index)",
      "  for i = 0 to n - 1",
      "    need = target - a[i]",
      "    if need in seen: return (seen[need], i)",
      "    seen[a[i]] = i",
      "  return none",
    ],
    view: "map",
    mapLabel: "value → index",
    stepsLabel: "Map lookups",
    limits: { minSize: 3, maxSize: 10, minValue: 1, maxValue: 20 },
    defaultValues: [8, 3, 11, 5, 7, 2],
    defaultArgs: [9],
    hint: "Unlike the two pointer version, the array doesn't need to be sorted.",
  },
  frequency: {
    key: "frequency",
    name: "Most Frequent Element",
    time: "O(n)",
    space: "O(n)",
    blurb:
      "Counting with a hash map: one pass over the array, adding 1 to each value's count, then pick the value with the biggest count. Counting this way is the first step of a huge number of interview problems, from anagrams to top k frequent elements.",
    pseudocode: [
      "mostFrequent(a)",
      "  count = empty map   (value → count)",
      "  for x in a",
      "    if x in count: count[x]++",
      "    else: count[x] = 1",
      "  best = the value with the biggest count",
      "  return best",
    ],
    view: "map",
    mapLabel: "value → count",
    stepsLabel: "Map updates",
    limits: { minSize: 3, maxSize: 12, minValue: 1, maxValue: 9 },
    defaultValues: [4, 1, 4, 2, 1, 4, 3],
    defaultArgs: [],
    hint: "Small values repeat more often. On a tie, the value seen first wins.",
  },
};

export const HASH_OP_LIST = Object.values(HASH_OPS);

export function hashParams(key: HashKey, size: number): HashParam[] {
  switch (key) {
    case "chaining":
      return [{ key: "m", label: "Table size", min: 3, max: 10 }];
    case "linear-probing":
      return [{ key: "m", label: "Table size", min: Math.max(3, size), max: 12 }];
    case "two-sum":
      return [{ key: "target", label: "Target", min: 2, max: 40 }];
    case "frequency":
      return [];
  }
}

export type HashValuesResult = { ok: true; values: number[] } | { ok: false; error: string };

export function parseHashValues(key: HashKey, text: string): HashValuesResult {
  const limits = HASH_OPS[key].limits;
  const r = parseIntList(text, { ...limits, unique: false });
  if (!r.ok) return r;
  if (limits.unique) {
    const repeat = r.values.find((v, i) => r.values.indexOf(v) !== i);
    if (repeat !== undefined) return { ok: false, error: `"${repeat}" is repeated. Keys in a hash set are unique.` };
  }
  return { ok: true, values: r.values };
}

/** Returns an error message, or null when the arguments suit an input of this size. */
export function checkHashArgs(key: HashKey, size: number, args: number[]): string | null {
  const params = hashParams(key, size);
  if (args.length !== params.length) return `Expected ${params.length} extra values.`;
  for (const [i, p] of params.entries()) {
    const n = args[i]!;
    if (!Number.isInteger(n) || n < p.min || n > p.max) {
      return key === "linear-probing" && n < p.min && n >= 3
        ? `The table needs at least ${p.min} slots for ${size} keys.`
        : `${p.label} must be an integer from ${p.min} to ${p.max}.`;
    }
  }
  return null;
}

/** Input from a shared link: anything missing or invalid falls back to the default run. */
export function hashInputOrDefault(key: HashKey, valuesText?: string | null, args?: number[]) {
  const meta = HASH_OPS[key];
  const parsed = valuesText ? parseHashValues(key, valuesText) : null;
  const values = parsed?.ok ? parsed.values : meta.defaultValues;
  const wanted = args ?? meta.defaultArgs;
  if (checkHashArgs(key, values.length, wanted) === null) return { values, args: wanted };
  if (checkHashArgs(key, values.length, meta.defaultArgs) === null) return { values, args: meta.defaultArgs };
  return { values: meta.defaultValues, args: meta.defaultArgs };
}

export function buildHashFrames(key: HashKey, values: number[], args: number[]): HashFrame[] {
  const frames: HashFrame[] = [];
  const n = values.length;
  const input = values.map((value, id) => ({ id, value, status: "idle" as InputStatus }));
  let table: HashBucket[] = [];
  const map: HashEntry[] = [];
  let current: number | null = null;
  let hash: string | null = null;
  let vars: { label: string; value: string }[] = [];
  let steps = 0;
  let result: string | null = null;

  const push = (caption: string, note: string, line: number) => {
    frames.push({
      input: input.map((c) => ({ ...c })),
      current,
      hash,
      table: table.map((b) => ({ ...b, entries: b.entries.map((e) => ({ ...e })) })),
      map: map.map((e) => ({ ...e })),
      vars: vars.map((v) => ({ ...v })),
      caption,
      note,
      line,
      steps,
      result,
    });
  };
  /** Clears this step's highlights before the next key. */
  const settle = () => {
    for (const b of table) {
      b.mark = "idle";
      for (const e of b.entries) e.status = "idle";
    }
    for (const e of map) e.status = "idle";
  };
  const visit = (i: number) => {
    if (current !== null && input[current]!.status === "active") input[current]!.status = "done";
    current = i;
    input[i]!.status = "active";
  };

  if (key === "chaining" || key === "linear-probing") {
    const [m] = args as [number];
    const chaining = key === "chaining";
    let stored = 0;
    const load = () => [
      { label: "load factor", value: `${stored}/${m} = ${(stored / m).toFixed(2)}` },
      { label: chaining ? "collisions" : "probes", value: String(steps) },
    ];
    vars = load();
    push(`Insert ${n} keys`, `hash(key) = key % ${m}`, 0);
    table = Array.from({ length: m }, (_, index) => ({ index, entries: [], mark: "idle" }));
    push(`Make ${m} empty ${chaining ? "buckets" : "slots"}`, `indexes 0 to ${m - 1}`, 1);

    values.forEach((k, idx) => {
      settle();
      visit(idx);
      let i = k % m;
      hash = `${k} % ${m} = ${i}`;
      table[i]!.mark = "target";
      push(`Hash ${k}`, `${k} % ${m} = ${i}`, 3);
      const entry: HashEntry = { id: idx, key: k, value: null, status: "new" };

      if (chaining) {
        const bucket = table[i]!;
        if (bucket.entries.length === 0) {
          bucket.entries.push(entry);
          stored++;
          vars = load();
          push(`Bucket ${i} is empty, put ${k} there`, "no collision", 4);
        } else {
          steps++;
          for (const e of bucket.entries) e.status = "collision";
          bucket.entries.push(entry);
          stored++;
          vars = load();
          push(
            `Collision at bucket ${i}, chain ${k} on`,
            `bucket ${i} holds ${bucket.entries.map((e) => e.key).join(" → ")}`,
            5,
          );
        }
      } else {
        let probes = 0;
        while (table[i]!.entries.length > 0) {
          table[i]!.mark = "taken";
          table[i]!.entries[0]!.status = "collision";
          push(`Slot ${i} is taken by ${table[i]!.entries[0]!.key}`, "collision", 4);
          steps++;
          probes++;
          i = (i + 1) % m;
          table[i]!.mark = "probe";
          vars = load();
          push(`Try slot ${i}`, `i = (i + 1) % ${m}`, 5);
        }
        table[i]!.entries.push(entry);
        table[i]!.mark = "target";
        stored++;
        vars = load();
        push(`Put ${k} in slot ${i}`, probes === 0 ? "first try" : `after ${probes} probe${probes > 1 ? "s" : ""}`, 6);
      }
      input[idx]!.status = "done";
    });

    settle();
    current = null;
    hash = null;
    const longest = Math.max(...table.map((b) => b.entries.length));
    result = chaining ? `${steps} collision${steps === 1 ? "" : "s"}` : `${steps} probe${steps === 1 ? "" : "s"}`;
    push(
      `All ${n} keys are stored`,
      chaining ? `${steps} collisions, longest chain ${longest}` : `${steps} extra probes in total`,
      chaining ? 6 : 7,
    );
    return frames;
  }

  if (key === "two-sum") {
    const [target] = args as [number];
    vars = [{ label: "target", value: String(target) }];
    push(`Find two values that add up to ${target}`, "remember what you've already seen", 0);
    push("Start with an empty map", "value → index", 1);

    for (let i = 0; i < n; i++) {
      settle();
      visit(i);
      const x = values[i]!;
      const need = target - x;
      vars = [{ label: "target", value: String(target) }, { label: "need", value: String(need) }];
      push(`a[${i}] = ${x}, it needs ${need}`, `${target} - ${x} = ${need}`, 3);
      steps++;
      const partner = map.find((e) => e.key === need);
      if (partner) {
        partner.status = "hit";
        input[partner.value!]!.status = "found";
        input[i]!.status = "found";
        result = `(${partner.value}, ${i})`;
        push(`${need} is in the map, at index ${partner.value}`, `answer: indices ${partner.value} and ${i}`, 4);
        return frames;
      }
      push(`${need} is not in the map`, "no partner yet", 4);
      const old = map.find((e) => e.key === x);
      if (old) {
        old.value = i;
        old.status = "new";
      } else {
        map.push({ id: i, key: x, value: i, status: "new" });
      }
      push(`Remember ${x} → ${i}`, `seen[${x}] = ${i}`, 5);
      input[i]!.status = "done";
    }
    settle();
    current = null;
    vars = [{ label: "target", value: String(target) }];
    result = "no pair";
    push(`No pair adds up to ${target}`, "every value was checked", 6);
    return frames;
  }

  // frequency
  push("Count how often each value appears", "one pass with a map", 0);
  push("Start with an empty map", "value → count", 1);
  for (let i = 0; i < n; i++) {
    settle();
    visit(i);
    const x = values[i]!;
    push(`Read ${x}`, `index ${i}`, 2);
    steps++;
    const entry = map.find((e) => e.key === x);
    if (entry) {
      entry.value = entry.value! + 1;
      entry.status = "hit";
      push(`${x} is already in the map, count becomes ${entry.value}`, `count[${x}]++`, 3);
    } else {
      map.push({ id: i, key: x, value: 1, status: "new" });
      push(`${x} is new, count it once`, `count[${x}] = 1`, 4);
    }
    input[i]!.status = "done";
  }
  settle();
  current = null;
  let best = map[0]!;
  for (const e of map) if (e.value! > best.value!) best = e;
  best.status = "hit";
  for (const c of input) c.status = c.value === best.key ? "found" : "idle";
  vars = [{ label: "best", value: `${best.key} (${best.value} times)` }];
  push(`${best.key} has the biggest count`, `${best.value} time${best.value === 1 ? "" : "s"}`, 5);
  result = String(best.key);
  push(`The most frequent value is ${best.key}`, `it appears ${best.value} time${best.value === 1 ? "" : "s"}`, 6);
  return frames;
}

export function randomHashInput(key: HashKey): { values: number[]; args: number[] } {
  const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
  switch (key) {
    case "chaining":
    case "linear-probing": {
      const size = int(5, 8);
      const set = new Set<number>();
      while (set.size < size) set.add(int(1, 99));
      const values = [...set];
      const m = key === "chaining" ? int(5, 8) : int(size, Math.min(12, size + 3));
      return { values, args: [m] };
    }
    case "two-sum": {
      const values = Array.from({ length: int(5, 8) }, () => int(1, 20));
      const i = int(0, values.length - 2);
      const j = int(i + 1, values.length - 1);
      const target = Math.random() < 0.75 ? values[i]! + values[j]! : int(2, 40);
      return { values, args: [target] };
    }
    case "frequency":
      return { values: Array.from({ length: int(6, 10) }, () => int(1, 5)), args: [] };
  }
}
