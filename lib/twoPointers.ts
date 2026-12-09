import { parseIntList, type IntListLimits } from "@/lib/inputs";

export type TpKey =
  | "pair-sum"
  | "remove-duplicates"
  | "max-sum-window"
  | "min-window"
  | "longest-unique";

export type TpCellStatus = "idle" | "window" | "active" | "found" | "kept" | "dup" | "dim";

export type TpCell = { id: number; label: string; status: TpCellStatus };

export type TpPointer = { label: string; index: number };

export type TpRange = { lo: number; hi: number };

export type TpFrame = {
  cells: TpCell[];
  /** At most two: the first is drawn above the cells, the second below. */
  pointers: TpPointer[];
  /** The range the algorithm is looking at right now. */
  window: TpRange | null;
  /** The best window found so far, drawn as a solid outline. */
  best: TpRange | null;
  vars: { label: string; value: string }[];
  caption: string;
  note: string;
  line: number;
  /** Array reads: sums, comparisons, adds and drops. */
  steps: number;
  result: string | null;
};

export type TpParam = { key: string; label: string; min: number; max: number };

export type TpMeta = {
  key: TpKey;
  name: string;
  family: "Two pointers" | "Sliding window";
  time: string;
  space: string;
  blurb: string;
  pseudocode: string[];
  /** Numbers, or a word of lowercase letters. */
  kind: "numbers" | "letters";
  /** Sorted for the student, because the technique needs sorted input. */
  sorted: boolean;
  defaultItems: string[];
  defaultArgs: number[];
  hint: string;
};

/** Numbers for the array problems. */
export const TP_NUMBER_LIMITS: IntListLimits = { minSize: 3, maxSize: 12, minValue: 1, maxValue: 20 };
/** Length of the word for the letters problem. */
export const TP_LETTER_LIMITS = { minSize: 3, maxSize: 12 };

const nums = (...v: number[]) => v.map(String);

export const TP_PROBLEMS: Record<TpKey, TpMeta> = {
  "pair-sum": {
    key: "pair-sum",
    name: "Pair With Target Sum",
    family: "Two pointers",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "In a sorted array, start one pointer at each end. If the two values add up to too little, the left one moves right to pick a bigger value. Too much, and the right one moves left. Every move rules out a whole row of pairs, so one pass is enough instead of checking every pair.",
    pseudocode: [
      "pairSum(a, target)",
      "  left = 0, right = n - 1",
      "  while left < right",
      "    sum = a[left] + a[right]",
      "    if sum == target: return (left, right)",
      "    if sum < target: left++",
      "    else: right--",
      "  return none",
    ],
    kind: "numbers",
    sorted: true,
    defaultItems: nums(2, 3, 5, 7, 9, 12, 15),
    defaultArgs: [16],
    hint: "The array is sorted for you, because this only works on sorted data.",
  },
  "remove-duplicates": {
    key: "remove-duplicates",
    name: "Remove Duplicates",
    family: "Two pointers",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "Both pointers start at the front of a sorted array. fast reads every value; slow marks the end of the part with no repeats. When fast finds a value slow hasn't got yet, slow steps forward and the value is copied there. The array is fixed in place, with no second array.",
    pseudocode: [
      "removeDuplicates(a)",
      "  slow = 0",
      "  for fast = 1 to n - 1",
      "    if a[fast] != a[slow]",
      "      slow++",
      "      a[slow] = a[fast]",
      "  return slow + 1",
    ],
    kind: "numbers",
    sorted: true,
    defaultItems: nums(1, 1, 2, 3, 3, 3, 5, 6, 6),
    defaultArgs: [],
    hint: "Sorted for you, so equal values sit next to each other. Repeat a few values.",
  },
  "max-sum-window": {
    key: "max-sum-window",
    name: "Max Sum of k in a Row",
    family: "Sliding window",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "A fixed-size sliding window. Add up the first k values once. After that, each slide one place right adds the value coming in and subtracts the one going out, so every new sum costs two operations instead of k.",
    pseudocode: [
      "maxSum(a, k)",
      "  sum = a[0] + ... + a[k - 1]",
      "  best = sum",
      "  for right = k to n - 1",
      "    sum += a[right] - a[right - k]",
      "    best = max(best, sum)",
      "  return best",
    ],
    kind: "numbers",
    sorted: false,
    defaultItems: nums(2, 1, 5, 1, 3, 2, 9, 4),
    defaultArgs: [3],
    hint: "k is the window size, from 1 to the array's length.",
  },
  "min-window": {
    key: "min-window",
    name: "Shortest Subarray With Sum ≥ Target",
    family: "Sliding window",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "A window that grows and shrinks. The right edge adds values until the sum reaches the target. Then the left edge drops values for as long as the sum stays big enough, recording the shortest length on the way. Each value enters once and leaves once, so it's linear.",
    pseudocode: [
      "minWindow(a, target)",
      "  left = 0, sum = 0, best = ∞",
      "  for right = 0 to n - 1",
      "    sum += a[right]",
      "    while sum >= target",
      "      best = min(best, right - left + 1)",
      "      sum -= a[left]; left++",
      "  return best (0 if none)",
    ],
    kind: "numbers",
    sorted: false,
    defaultItems: nums(2, 3, 1, 2, 4, 3),
    defaultArgs: [7],
    hint: "Values must be positive, which is what makes shrinking safe.",
  },
  "longest-unique": {
    key: "longest-unique",
    name: "Longest Substring Without Repeats",
    family: "Sliding window",
    time: "O(n)",
    space: "O(k)",
    blurb:
      "The window holds letters with no repeats, and a set remembers which letters are inside. The right edge takes the next letter. If that letter is already in the window, the left edge drops letters until the old copy is gone. The longest window seen is the answer.",
    pseudocode: [
      "longestUnique(s)",
      "  left = 0, best = 0, seen = {}",
      "  for right = 0 to n - 1",
      "    while s[right] in seen",
      "      remove s[left] from seen; left++",
      "    add s[right] to seen",
      "    best = max(best, right - left + 1)",
      "  return best",
    ],
    kind: "letters",
    sorted: false,
    defaultItems: [..."abcabcbb"],
    defaultArgs: [],
    hint: "Lowercase letters only. Repeat a few to make the window shrink.",
  },
};

export const TP_LIST = Object.values(TP_PROBLEMS);

/** The extra inputs a problem takes, with ranges for an input of this size. */
export function tpParams(key: TpKey, size: number): TpParam[] {
  switch (key) {
    case "pair-sum":
      return [{ key: "target", label: "Target", min: 2, max: 40 }];
    case "max-sum-window":
      return [{ key: "k", label: "k", min: 1, max: Math.max(1, size) }];
    case "min-window":
      return [{ key: "target", label: "Target", min: 1, max: 99 }];
    default:
      return [];
  }
}

export type TpValuesResult = { ok: true; items: string[] } | { ok: false; error: string };

/** Parses the student's array or word; sorts it when the problem needs sorted input. */
export function parseTpValues(key: TpKey, text: string): TpValuesResult {
  const meta = TP_PROBLEMS[key];
  if (meta.kind === "letters") {
    const word = text.toLowerCase().replace(/[\s,]+/g, "");
    const { minSize, maxSize } = TP_LETTER_LIMITS;
    if (!/^[a-z]*$/.test(word)) return { ok: false, error: "Use lowercase letters a–z only." };
    if (word.length < minSize || word.length > maxSize) {
      return { ok: false, error: `Enter ${minSize}–${maxSize} letters.` };
    }
    return { ok: true, items: [...word] };
  }
  const r = parseIntList(text, TP_NUMBER_LIMITS);
  if (!r.ok) return r;
  const values = meta.sorted ? [...r.values].sort((a, b) => a - b) : r.values;
  return { ok: true, items: values.map(String) };
}

/** How the input is written in the text box and in a shared link. */
export function formatTpValues(key: TpKey, items: string[], forUrl = false): string {
  if (TP_PROBLEMS[key].kind === "letters") return items.join("");
  return items.join(forUrl ? "," : ", ");
}

/** Returns an error message, or null when the arguments suit an input of this size. */
export function checkTpArgs(key: TpKey, size: number, args: number[]): string | null {
  const params = tpParams(key, size);
  if (args.length !== params.length) return `Expected ${params.length} extra values.`;
  for (const [i, p] of params.entries()) {
    const n = args[i]!;
    if (!Number.isInteger(n) || n < p.min || n > p.max) {
      return `${p.label} must be an integer from ${p.min} to ${p.max}.`;
    }
  }
  return null;
}

/** Input from a shared link: anything missing or invalid falls back to the default run. */
export function tpInputOrDefault(key: TpKey, valuesText?: string | null, args?: number[]) {
  const meta = TP_PROBLEMS[key];
  const parsed = valuesText ? parseTpValues(key, valuesText) : null;
  const items = parsed?.ok ? parsed.items : meta.defaultItems;
  const wanted = args ?? meta.defaultArgs;
  if (checkTpArgs(key, items.length, wanted) === null) return { items, args: wanted };
  if (checkTpArgs(key, items.length, meta.defaultArgs) === null) return { items, args: meta.defaultArgs };
  return { items: meta.defaultItems, args: meta.defaultArgs };
}

export function buildTpFrames(key: TpKey, items: string[], args: number[]): TpFrame[] {
  const frames: TpFrame[] = [];
  const n = items.length;
  const cells: TpCell[] = items.map((label, id) => ({ id, label, status: "idle" }));
  let pointers: TpPointer[] = [];
  let window: TpRange | null = null;
  let best: TpRange | null = null;
  let vars: { label: string; value: string }[] = [];
  let steps = 0;
  let result: string | null = null;

  const push = (caption: string, note: string, line: number) => {
    frames.push({
      cells: cells.map((c) => ({ ...c })),
      pointers: pointers.filter((p) => p.index >= 0 && p.index < n).map((p) => ({ ...p })),
      window: window && { ...window },
      best: best && { ...best },
      vars: vars.map((v) => ({ ...v })),
      caption,
      note,
      line,
      steps,
      result,
    });
  };
  const paint = (status: (i: number) => TpCellStatus) => {
    cells.forEach((c, i) => (c.status = status(i)));
  };
  const inside = (r: TpRange | null, i: number) => r !== null && i >= r.lo && i <= r.hi;

  if (key === "pair-sum") {
    const a = items.map(Number);
    const [target] = args as [number];
    vars = [{ label: "target", value: String(target) }];
    push("A sorted array", `find two values that add up to ${target}`, 0);

    let l = 0;
    let r = n - 1;
    const show = () => {
      pointers = [{ label: "L", index: l }, { label: "R", index: r }];
      window = { lo: l, hi: r };
      paint((i) => (i < l || i > r ? "dim" : i === l || i === r ? "active" : "idle"));
    };
    show();
    push("Start at both ends", `L = 0, R = ${n - 1}`, 1);
    while (l < r) {
      const sum = a[l]! + a[r]!;
      steps++;
      vars = [{ label: "target", value: String(target) }, { label: "sum", value: String(sum) }];
      push(`${a[l]} + ${a[r]} = ${sum}`, `the target is ${target}`, 3);
      if (sum === target) {
        paint((i) => (i === l || i === r ? "found" : i < l || i > r ? "dim" : "idle"));
        result = `(${l}, ${r})`;
        push(`${sum} = ${target}, found the pair`, `indices ${l} and ${r}`, 4);
        return frames;
      }
      if (sum < target) {
        l++;
        show();
        push(`${sum} < ${target}, move L right`, "a bigger left value raises the sum", 5);
      } else {
        r--;
        show();
        push(`${sum} > ${target}, move R left`, "a smaller right value lowers the sum", 6);
      }
    }
    pointers = [];
    window = null;
    paint(() => "dim");
    result = "no pair";
    push(`No pair adds up to ${target}`, "L and R met in the middle", 7);
    return frames;
  }

  if (key === "remove-duplicates") {
    push("A sorted array", "equal values sit next to each other", 0);
    let slow = 0;
    const show = (fast: number | null) => {
      pointers = [{ label: "slow", index: slow }, ...(fast === null ? [] : [{ label: "fast", index: fast }])];
      paint((i) => (i <= slow ? "kept" : i === fast ? "active" : "idle"));
      vars = [{ label: "unique so far", value: String(slow + 1) }];
    };
    show(null);
    push(`Keep ${cells[0]!.label}`, "the first value is never a repeat", 1);
    for (let fast = 1; fast < n; fast++) {
      show(fast);
      steps++;
      const v = cells[fast]!.label;
      push(`Compare ${v} with ${cells[slow]!.label}`, "is a[fast] new?", 3);
      if (v === cells[slow]!.label) {
        cells[fast]!.status = "dup";
        push(`${v} is a repeat, skip it`, "only fast moves on", 3);
        continue;
      }
      slow++;
      show(fast);
      push(`${v} is new, move slow to ${slow}`, "slow++", 4);
      cells[slow]!.label = v;
      show(fast);
      push(`Copy ${v} into index ${slow}`, `a[${slow}] = a[${fast}]`, 5);
    }
    const k = slow + 1;
    pointers = [];
    paint((i) => (i < k ? "kept" : "dim"));
    vars = [{ label: "k", value: String(k) }];
    result = String(k);
    push(`${k} unique values`, `the first ${k} slots hold them, in order`, 6);
    return frames;
  }

  if (key === "max-sum-window") {
    const a = items.map(Number);
    const [k] = args as [number];
    push(`Find the biggest sum of ${k} values in a row`, `window size k = ${k}`, 0);

    let sum = 0;
    for (let i = 0; i < k; i++) sum += a[i]!;
    steps += k;
    let bestSum = sum;
    const show = (lo: number, hi: number, dropped: number | null) => {
      window = { lo, hi };
      pointers = [{ label: "L", index: lo }, { label: "R", index: hi }];
      paint((i) => (i === dropped ? "dim" : i === hi && dropped !== null ? "active" : inside(window, i) ? "window" : "idle"));
      vars = [{ label: "sum", value: String(sum) }, { label: "best", value: String(bestSum) }];
    };
    show(0, k - 1, null);
    vars = [{ label: "sum", value: String(sum) }];
    push(`First window: ${a.slice(0, k).join(" + ")} = ${sum}`, `add up the first ${k}`, 1);
    best = { lo: 0, hi: k - 1 };
    show(0, k - 1, null);
    push(`best = ${sum}`, "the only window so far", 2);

    for (let r = k; r < n; r++) {
      const [into, out] = [a[r]!, a[r - k]!];
      sum += into - out;
      steps += 2;
      show(r - k + 1, r, r - k);
      push(`Slide: add ${into}, drop ${out}`, `sum = ${sum}`, 4);
      if (sum > bestSum) {
        const before = bestSum;
        bestSum = sum;
        best = { lo: r - k + 1, hi: r };
        show(r - k + 1, r, null);
        push(`${sum} beats ${before}, new best`, `best = ${sum}`, 5);
      } else {
        show(r - k + 1, r, null);
        push(`${sum} doesn't beat ${bestSum}`, `best stays ${bestSum}`, 5);
      }
    }
    const win = best!;
    pointers = [];
    window = win;
    paint((i) => (inside(win, i) ? "found" : "idle"));
    result = String(bestSum);
    push(`The biggest sum is ${bestSum}`, `indices ${win.lo} to ${win.hi}`, 6);
    return frames;
  }

  if (key === "min-window") {
    const a = items.map(Number);
    const [target] = args as [number];
    let l = 0;
    let sum = 0;
    let bestLen = Infinity;
    const show = (r: number) => {
      window = l <= r ? { lo: l, hi: r } : null;
      pointers = [{ label: "L", index: l }, ...(r >= 0 ? [{ label: "R", index: r }] : [])];
      paint((i) => (i === r ? "active" : inside(window, i) ? "window" : "idle"));
      vars = [
        { label: "target", value: String(target) },
        { label: "sum", value: String(sum) },
        { label: "best", value: bestLen === Infinity ? "none" : String(bestLen) },
      ];
    };
    push(`Shortest window with sum ≥ ${target}`, "grow on the right, shrink on the left", 0);
    show(-1);
    push("Start with an empty window", "L = 0, sum = 0", 1);

    for (let r = 0; r < n; r++) {
      sum += a[r]!;
      steps++;
      show(r);
      push(`Add ${a[r]}`, `sum = ${sum}`, 3);
      if (sum < target) {
        push(`${sum} < ${target}, keep growing`, "move R right", 4);
        continue;
      }
      while (sum >= target) {
        push(`${sum} ≥ ${target}, try shrinking`, `window length ${r - l + 1}`, 4);
        const len = r - l + 1;
        if (len < bestLen) {
          bestLen = len;
          best = { lo: l, hi: r };
          show(r);
          push(`Length ${len}, new best`, `best = ${len}`, 5);
        } else {
          push(`Length ${len}, not shorter`, `best stays ${bestLen}`, 5);
        }
        const dropped = a[l]!;
        sum -= dropped;
        l++;
        steps++;
        show(r);
        push(`Drop ${dropped} from the left`, `sum = ${sum}`, 6);
      }
    }
    pointers = [];
    window = best;
    paint((i) => (inside(best, i) ? "found" : "idle"));
    vars = [{ label: "best", value: bestLen === Infinity ? "none" : String(bestLen) }];
    result = bestLen === Infinity ? "0" : String(bestLen);
    push(
      bestLen === Infinity ? `No window reaches ${target}` : `The shortest window has length ${bestLen}`,
      bestLen === Infinity ? "even the whole array is too small, so return 0" : `indices ${best!.lo} to ${best!.hi}`,
      7,
    );
    return frames;
  }

  // longest-unique
  const s = items;
  let l = 0;
  let bestLen = 0;
  const seen = new Set<string>();
  const show = (r: number, inWindowUpTo: number) => {
    window = l <= inWindowUpTo ? { lo: l, hi: inWindowUpTo } : null;
    pointers = [{ label: "L", index: l }, ...(r < n ? [{ label: "R", index: r }] : [])];
    paint((i) => (i === r ? "active" : inside(window, i) ? "window" : "idle"));
    vars = [
      { label: "seen", value: `{${s.slice(l, inWindowUpTo + 1).join(", ")}}` },
      { label: "best", value: String(bestLen) },
    ];
  };
  push("Longest stretch with no repeated letter", `"${s.join("")}"`, 0);
  show(n, -1);
  push("Empty window, nothing seen yet", "L = 0, best = 0", 1);
  for (let r = 0; r < n; r++) {
    const c = s[r]!;
    show(r, r - 1);
    steps++;
    push(`Look at '${c}'`, `R = ${r}`, 2);
    while (seen.has(c)) {
      const j = s.indexOf(c, l);
      cells[j]!.status = "dup";
      push(`'${c}' is already in the window`, `at index ${j}`, 3);
      seen.delete(s[l]!);
      l++;
      steps++;
      show(r, r - 1);
      push(`Drop '${s[l - 1]}' from the left`, `L = ${l}`, 4);
    }
    seen.add(c);
    show(r, r);
    push(`Add '${c}' to the window`, `seen = {${s.slice(l, r + 1).join(", ")}}`, 5);
    const len = r - l + 1;
    const word = s.slice(l, r + 1).join("");
    if (len > bestLen) {
      bestLen = len;
      best = { lo: l, hi: r };
      show(r, r);
      push(`"${word}" has length ${len}, new best`, `best = ${len}`, 6);
    } else {
      push(`"${word}" has length ${len}`, `best stays ${bestLen}`, 6);
    }
  }
  const win = best!;
  pointers = [];
  window = win;
  paint((i) => (inside(win, i) ? "found" : "idle"));
  vars = [{ label: "best", value: String(bestLen) }];
  result = String(bestLen);
  push(`Longest is "${s.slice(win.lo, win.hi + 1).join("")}", length ${bestLen}`, `indices ${win.lo} to ${win.hi}`, 7);
  return frames;
}

/** Reads a frame's variable by name, e.g. "sum". */
export function tpVar(frame: TpFrame, label: string): string | undefined {
  return frame.vars.find((v) => v.label === label)?.value;
}

export function randomTpInput(key: TpKey): { items: string[]; args: number[] } {
  const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
  const many = (size: number, min: number, max: number) => Array.from({ length: size }, () => int(min, max));
  switch (key) {
    case "pair-sum": {
      const values = [...new Set(many(int(6, 9), 1, 20))].sort((a, b) => a - b);
      while (values.length < 4) values.push(values.at(-1)! + 1);
      const i = int(0, values.length - 2);
      const j = int(i + 1, values.length - 1);
      const target = Math.random() < 0.75 ? values[i]! + values[j]! : int(2, 40);
      return { items: values.map(String), args: [Math.min(40, Math.max(2, target))] };
    }
    case "remove-duplicates":
      return { items: many(int(6, 10), 1, 6).sort((a, b) => a - b).map(String), args: [] };
    case "max-sum-window": {
      const size = int(6, 10);
      return { items: many(size, 1, 20).map(String), args: [int(2, 4)] };
    }
    case "min-window":
      return { items: many(int(6, 10), 1, 9).map(String), args: [int(8, 25)] };
    case "longest-unique":
      return { items: many(int(6, 10), 0, 4).map((c) => "abcde"[c]!), args: [] };
  }
}
