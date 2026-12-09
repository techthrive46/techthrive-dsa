import type { Frame as SortFrame, AlgoKey } from "@/lib/sorting";
import type { SearchAlgoKey, SearchFrame } from "@/lib/searching";
import type { Frame as TreeFrame, TreeOpKey } from "@/lib/trees";
import type { Frame as RecursionFrame, PegId, RecursionAlgoKey } from "@/lib/recursion";
import type { Frame as StructureFrame } from "@/lib/stacksQueues";
import type { Frame as ListFrame, ListOpKey } from "@/lib/linkedLists";
import { tpVar, type TpFrame, type TpKey } from "@/lib/twoPointers";
import type { HashFrame, HashKey } from "@/lib/hashing";
import type { GraphFrame, GraphKey } from "@/lib/graphs";

/** "What happens next?", asked on one frame and answered by the frames after it. */
export type Question = {
  prompt: string;
  options: string[];
  answer: string;
  /** Why, shown after answering. */
  explain: string;
};

export type QuestionMap = ReadonlyMap<number, Question>;

/** Looks at the current frame and the next one; null when there's nothing worth asking. */
type Asker<F> = (frame: F, next: F, frames: F[]) => Question | null;

const MAX_QUESTIONS = 10;

/** The questions for one run, spread evenly so a long sort doesn't ask dozens. */
export function pickQuestions<F>(frames: F[], ask: Asker<F>): QuestionMap {
  const all: [number, Question][] = [];
  for (let i = 0; i + 1 < frames.length; i++) {
    const q = ask(frames[i]!, frames[i + 1]!, frames);
    if (q) all.push([i, q]);
  }
  if (all.length <= MAX_QUESTIONS) return new Map(all);
  return new Map(
    Array.from({ length: MAX_QUESTIONS }, (_, k) => all[Math.floor((k * all.length) / MAX_QUESTIONS)]!),
  );
}

/** A question from the answer plus other candidates, or null with nothing to choose between. */
function choose(
  prompt: string,
  answer: string | number,
  others: (string | number)[],
  explain: string,
): Question | null {
  const right = String(answer);
  const options = [...new Set([right, ...others.map(String)])].slice(0, 4);
  if (options.length < 2) return null;
  // Sorted, so the position never gives the answer away.
  options.sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return { prompt, options, answer: right, explain };
}

const pick = (prompt: string, options: string[], answer: string, explain: string): Question => ({
  prompt,
  options,
  answer,
  explain,
});

/* ---------------- Sorting ---------------- */

export const sortingQuestion =
  (algo: AlgoKey): Asker<SortFrame> =>
  (frame, next, frames) => {
    const at = (i: number) => frame.array[i]!.value;
    const cmp = frame.comparing;

    switch (algo) {
      case "bubble":
      case "insertion":
      case "shell":
      case "cocktail":
      case "gnome": {
        if (cmp.length !== 2) return null;
        const [x, y] = [at(cmp[0]!), at(cmp[1]!)];
        const swap = next.swapping.length === 2;
        return pick(
          `${x} and ${y}: will they swap?`,
          ["Swap", "No swap"],
          swap ? "Swap" : "No swap",
          swap ? `${x} > ${y}, so they swap.` : `${x} ≤ ${y}, so they stay.`,
        );
      }
      case "selection": {
        if (cmp.length !== 2) return null;
        const [min, cur] = [at(cmp[0]!), at(cmp[1]!)];
        const isNew = cur < min;
        return pick(
          `Does ${cur} become the new minimum?`,
          ["Yes", "No"],
          isNew ? "Yes" : "No",
          isNew ? `${cur} < ${min}, so it's the new minimum.` : `${cur} isn't smaller than ${min}.`,
        );
      }
      case "quick": {
        if (cmp.length !== 1 || frame.pivot === null) return null;
        const [cur, pivot] = [at(cmp[0]!), at(frame.pivot)];
        const left = cur < pivot;
        return pick(
          `Which side of pivot ${pivot} does ${cur} belong on?`,
          ["Left", "Right"],
          left ? "Left" : "Right",
          left
            ? `${cur} < ${pivot}, so it goes left.`
            : `${cur} isn't smaller than ${pivot}, so it stays right.`,
        );
      }
      case "heap": {
        if (cmp.length < 2) return null;
        const [parent, ...children] = cmp.map(at);
        const child = next.swapping.length === 2 ? at(next.swapping[1]!) : null;
        const swaps = [...new Set(children)].map((c) => `Swap with ${c}`);
        return pick(
          `Parent ${parent}: what happens?`,
          [...swaps, "No swap"],
          child === null ? "No swap" : `Swap with ${child}`,
          child === null
            ? `${parent} is already at least as big as its children.`
            : `${child} is the largest, so it moves up.`,
        );
      }
      case "merge": {
        const m = /^Compare (\d+) and (\d+), take (\d+)$/.exec(next.caption);
        if (!m || m[1] === m[2]) return null;
        return choose(
          `The fronts are ${m[1]} and ${m[2]}. Which is taken?`,
          m[3]!,
          [m[1]!, m[2]!],
          `Merging always takes the smaller front: ${m[3]}.`,
        );
      }
      case "radix": {
        const m = /^Element (\d+) has digit (\d) at place (\d+)$/.exec(next.caption);
        if (!m) return null;
        const d = Number(m[2]);
        const place = m[3] === "1" ? "ones" : "tens";
        return choose(
          `${m[1]} is next. Which bucket, by its ${place} digit?`,
          d,
          [...m[1]!.padStart(2, "0"), (d + 1) % 10, (d + 4) % 10],
          `The ${place} digit of ${m[1]} is ${d}.`,
        );
      }
      case "counting":
      case "bucket": {
        const m = /place (\d+) at index (\d+)$/.exec(next.caption);
        if (!m) return null;
        const values = frames[0]!.array.map((item) => item.value);
        const bigger = values.filter((v) => v > Number(m[1])).sort((a, b) => a - b);
        // Values already placed too, or the answer would always be the smallest option.
        const smaller = values.filter((v) => v < Number(m[1]));
        return choose(
          `Which value goes into index ${m[2]}?`,
          m[1]!,
          [...smaller.slice(0, 1), ...bigger],
          `${m[1]} is the smallest value not placed yet.`,
        );
      }
    }
  };

/* ---------------- Searching ---------------- */

export const searchQuestion =
  (algo: SearchAlgoKey): Asker<SearchFrame> =>
  (frame, next, frames) => {
    const { target, checking } = frame;

    if (algo === "linear") {
      if (frame !== frames[0]) return null;
      const total = frames.at(-1)!.comparisons;
      const size = frame.array.length;
      return choose(
        `How many comparisons until the search for ${target} ends?`,
        total,
        [size, 1, Math.ceil(size / 2)],
        `It checks from the left, one at a time: ${total} in this run.`,
      );
    }

    if (algo === "jump") {
      if (!/^(Block size|End of block)/.test(frame.caption)) return null;
      const jumps = next.caption.startsWith("End of block");
      if (!jumps && !next.caption.startsWith("Target must be")) return null;
      return pick(
        `Looking for ${target}: jump past the next block, or scan it?`,
        ["Jump past", "Scan it"],
        jumps ? "Jump past" : "Scan it",
        `${next.caption}.`,
      );
    }

    if (algo === "ternary") {
      if (!frame.caption.startsWith("Midpoint 1")) return null;
      const answer = next.caption.startsWith("Found")
        ? "Found it"
        : next.caption.includes("discard right")
          ? "Left third"
          : next.caption.includes("discard left")
            ? "Right third"
            : "Middle third";
      return pick(
        `Looking for ${target}: where next?`,
        ["Left third", "Middle third", "Right third", "Found it"],
        answer,
        `${next.caption}.`,
      );
    }

    if (checking === null || !/^(Middle of|Probed|Binary search mid)/.test(frame.caption)) return null;
    const value = frame.array[checking]!.value;
    const answer = value === target ? "Found it" : value < target ? "Right" : "Left";
    return pick(
      `a[${checking}] is ${value} and the target is ${target}. Where next?`,
      ["Left", "Found it", "Right"],
      answer,
      value === target
        ? `${value} is the target.`
        : `${value} ${value < target ? "<" : ">"} ${target}, so only the ${answer.toLowerCase()} side can hold it.`,
    );
  };

/* ---------------- Trees ---------------- */

export const treeQuestion =
  (op: TreeOpKey): Asker<TreeFrame> =>
  (frame, next) => {
    if (op === "insert" || op === "delete") {
      const m = /^Compare (\d+) with (\d+)$/.exec(frame.caption);
      if (!m) return null;
      const [value, node] = [Number(m[1]), Number(m[2])];
      const answer = value === node ? "They match" : value < node ? "Go left" : "Go right";
      return pick(
        `Looking for ${value}, we reached ${node}. What now?`,
        ["Go left", "They match", "Go right"],
        answer,
        value === node
          ? `${value} is right here.`
          : `${value} ${value < node ? "<" : ">"} ${node}, so ${answer.toLowerCase()}.`,
      );
    }

    if (op === "avl") {
      if (!frame.caption.includes("is unbalanced")) return null;
      const answer = next.caption.endsWith("first")
        ? "Two rotations"
        : next.caption.startsWith("Rotate left")
          ? "Rotate left"
          : "Rotate right";
      return pick(
        "Which rotation fixes this?",
        ["Rotate left", "Rotate right", "Two rotations"],
        answer,
        `${next.caption}.`,
      );
    }

    if (next.visited.length === frame.visited.length) return null;
    const value = next.visited.at(-1)!;
    const left = frame.tree.nodes.map((n) => n.value).filter((v) => !frame.visited.includes(v));
    const order = {
      inorder: "left, node, right",
      preorder: "node, left, right",
      postorder: "left, right, node",
    }[op];
    return choose("Which value is output next?", value, left, `${value}: the order is ${order}.`);
  };

/* ---------------- Recursion ---------------- */

export const recursionQuestion =
  (algo: RecursionAlgoKey): Asker<RecursionFrame> =>
  (frame, next) => {
    if (algo === "hanoi") {
      const move = next.towers?.move;
      if (!move || !frame.towers) return null;
      const pegs = frame.towers.pegs;
      const ids: PegId[] = ["A", "B", "C"];
      const top = (p: PegId) => pegs[p].at(-1) ?? Infinity;
      const legal = ids.flatMap((from) =>
        ids.filter((to) => top(from) < top(to)).map((to) => `Disk ${top(from)}: ${from} → ${to}`),
      );
      const answer = `Disk ${move.disk}: ${move.from} → ${move.to}`;
      return choose("Which disk moves next?", answer, legal, `${next.caption}.`);
    }

    const combined = /^(\w+\(\d+\)) = .+ = (\d+)$/.exec(next.caption);
    if (combined) {
      const value = Number(combined[2]);
      const others =
        algo === "factorial" ? [value / 2, value * 2, value + 1] : [value + 1, value + 2, value - 1];
      return choose(`What will ${combined[1]} return?`, value, others, `${next.caption}.`);
    }

    if (!frame.caption.startsWith("Call ")) return null;
    const base = next.caption.includes("base case");
    return pick(
      `${frame.caption.slice(5)}: base case, or another call?`,
      ["Base case", "Another call"],
      base ? "Base case" : "Another call",
      base ? `${next.caption}.` : "It isn't small enough yet, so it calls itself again.",
    );
  };

/* ---------------- Stacks & queues ---------------- */

export const structureQuestion: Asker<StructureFrame> = (frame, next) => {
  if (next.action !== "pop" && next.action !== "dequeue") return null;
  const isPop = next.action === "pop";
  const out = next.elements.find((e) => e.id === next.highlightId)!.value;
  const values = frame.elements.map((e) => e.value);
  return choose(
    `${next.action}() runs next. Which value comes out?`,
    out,
    // The wrong end first: it's the mistake worth catching.
    isPop ? values : [...values].reverse(),
    isPop ? `${out} went in last, so it comes out first.` : `${out} has waited longest, so it goes first.`,
  );
};

/* ---------------- Linked lists ---------------- */

export const listQuestion =
  (op: ListOpKey): Asker<ListFrame> =>
  (frame, next) => {
    const name = (id: number | null) =>
      id === null ? "null" : String(frame.nodes.find((n) => n.id === id)!.value);
    const pointer = (f: ListFrame, label: string) =>
      f.pointers.find((p) => p.label === label)?.nodeId ?? null;

    switch (op) {
      case "insert":
        if (frame.line === 1 && next.line === 2) {
          return pick(
            "Which link changes first?",
            ["head = node", "node.next = head"],
            "node.next = head",
            "Move head first and you lose the way to the old list.",
          );
        }
        if (next.line === 5) {
          return pick(
            "Which link changes first?",
            ["curr.next = node", "node.next = curr.next"],
            "node.next = curr.next",
            "Change curr.next first and the rest of the list is lost.",
          );
        }
        return null;
      case "delete": {
        const m = /^Is the (head|next node) (\d+)\?$/.exec(frame.caption);
        if (!m) return null;
        const unlink = next.nodes.some((n) => n.status === "deleted");
        return pick(
          `We're deleting ${m[2]}. What happens at the ${m[1]}?`,
          ["Unlink it", "Move on"],
          unlink ? "Unlink it" : "Move on",
          unlink ? `It holds ${m[2]}, so it's unlinked.` : `It doesn't hold ${m[2]}.`,
        );
      }
      case "reverse": {
        if (next.line !== 4) return null;
        const curr = pointer(frame, "curr");
        const prev = pointer(frame, "prev");
        return choose(
          `Where will ${name(curr)} point next?`,
          name(prev),
          [name(pointer(frame, "next")), name(curr), "null"],
          `It flips back to prev, which is ${name(prev)}.`,
        );
      }
      case "cycle": {
        if (next.line !== 4) return null;
        const landed = name(pointer(next, "fast"));
        return choose(
          "fast moves two steps. Where does it land?",
          landed,
          [name(pointer(frame, "fast")), name(pointer(frame, "slow")), ...frame.nodes.map((n) => n.value), "null"],
          `Two arrows along is ${landed}.`,
        );
      }
    }
  };

/* ---------------- Two pointers & sliding window ---------------- */

export const twoPointerQuestion =
  (key: TpKey): Asker<TpFrame> =>
  (frame, next) => {
    switch (key) {
      case "pair-sum": {
        if (frame.line !== 3) return null;
        const sum = Number(tpVar(frame, "sum"));
        const target = Number(tpVar(frame, "target"));
        const answer = sum === target ? "Found it" : sum < target ? "Move L right" : "Move R left";
        return pick(
          `The sum is ${sum} and the target is ${target}. What next?`,
          ["Move L right", "Found it", "Move R left"],
          answer,
          sum === target
            ? `${sum} is the target.`
            : sum < target
              ? `${sum} is too small, and only a bigger left value can raise it.`
              : `${sum} is too big, and only a smaller right value can lower it.`,
        );
      }
      case "remove-duplicates": {
        if (frame.line !== 3 || !frame.caption.startsWith("Compare")) return null;
        const skip = next.caption.includes("repeat");
        return pick(
          `${frame.caption}: keep it or skip it?`,
          ["Keep it", "Skip it"],
          skip ? "Skip it" : "Keep it",
          skip ? "It equals the last value kept, so it's a repeat." : "It differs from the last value kept, so it's new.",
        );
      }
      case "max-sum-window": {
        const m = /^Slide: add (\d+), drop (\d+)$/.exec(next.caption);
        if (!m) return null;
        const old = Number(tpVar(frame, "sum"));
        const [into, out] = [Number(m[1]), Number(m[2])];
        const answer = old + into - out;
        return choose(
          `The window slides right: ${into} comes in and ${out} goes out. What's the new sum?`,
          answer,
          [old + into, old - out, old],
          `${old} + ${into} - ${out} = ${answer}.`,
        );
      }
      case "min-window": {
        if (frame.line !== 3) return null;
        const sum = Number(tpVar(frame, "sum"));
        const target = Number(tpVar(frame, "target"));
        const shrink = sum >= target;
        return pick(
          `The sum is ${sum} and the target is ${target}. What next?`,
          ["Grow to the right", "Shrink from the left"],
          shrink ? "Shrink from the left" : "Grow to the right",
          shrink
            ? `${sum} ≥ ${target}, so record the length and try a shorter window.`
            : `${sum} < ${target}, so the window needs more values.`,
        );
      }
      case "longest-unique": {
        const m = /^Look at '([a-z])'$/.exec(frame.caption);
        if (!m) return null;
        const repeat = next.line === 3;
        return pick(
          `Is '${m[1]}' already in the window?`,
          ["Yes", "No"],
          repeat ? "Yes" : "No",
          repeat ? `'${m[1]}' is inside, so the left edge has to move.` : `'${m[1]}' isn't inside, so the window just grows.`,
        );
      }
    }
  };

/* ---------------- Hashing ---------------- */

export const hashQuestion =
  (key: HashKey): Asker<HashFrame> =>
  (frame, next, frames) => {
    switch (key) {
      case "chaining": {
        const m = /^Hash (\d+)$/.exec(next.caption);
        if (!m) return null;
        const k = Number(m[1]);
        const size = next.table.length;
        const i = k % size;
        return choose(
          `Which bucket does ${k} go to?`,
          i,
          [(i + 1) % size, (i + size - 1) % size, Math.floor(k / 10) % size],
          `${k} % ${size} = ${i}.`,
        );
      }
      case "linear-probing": {
        const m = /^Hash (\d+)$/.exec(frame.caption);
        if (!m) return null;
        const placed = frames.slice(frames.indexOf(frame)).find((f) => f.line === 6);
        const slot = placed && /slot (\d+)$/.exec(placed.caption);
        if (!slot) return null;
        const size = frame.table.length;
        const i = Number(m[1]) % size;
        return choose(
          `${m[1]} hashes to slot ${i}. Which slot does it end up in?`,
          Number(slot[1]),
          [i, (i + 1) % size, (i + 2) % size],
          `${placed!.caption}.`,
        );
      }
      case "two-sum": {
        const m = /needs (-?\d+)$/.exec(frame.caption);
        if (!m) return null;
        const found = next.caption.startsWith(`${m[1]} is in`);
        return pick(
          `Is ${m[1]} already in the map?`,
          ["Yes", "No"],
          found ? "Yes" : "No",
          found ? `${m[1]} was seen earlier, so that's the pair.` : `${m[1]} hasn't been seen yet.`,
        );
      }
      case "frequency": {
        const m = /^Read (\d+)$/.exec(frame.caption);
        if (!m) return null;
        const count = next.map.find((e) => e.key === Number(m[1]))?.value;
        if (!count) return null;
        return choose(
          `What is count[${m[1]}] after this step?`,
          count,
          [count + 1, count - 1 || 2, 1],
          `${m[1]} has now been seen ${count} time${count === 1 ? "" : "s"}.`,
        );
      }
    }
  };

/* ---------------- Graphs ---------------- */

export const graphQuestion =
  (key: GraphKey): Asker<GraphFrame> =>
  (frame, next) => {
    const out = next.current;
    switch (key) {
      case "bfs": {
        if (next.line === 3 && out && frame.structure.length >= 2) {
          return choose(
            "Which node leaves the queue next?",
            out,
            frame.structure,
            `A queue is first in, first out, and ${out} has waited longest.`,
          );
        }
        const m = /^([A-H]) (is new|was already seen)/.exec(next.caption);
        if (!m || !frame.current) return null;
        const isNew = m[2] === "is new";
        return pick(
          `${frame.current} checks its neighbor ${m[1]}. What happens?`,
          ["Add it to the queue", "Skip it"],
          isNew ? "Add it to the queue" : "Skip it",
          isNew ? `${m[1]} hasn't been seen yet.` : `${m[1]} was seen before, so it's queued or done already.`,
        );
      }
      case "dfs": {
        const m = /^([A-H]) (isn't visited yet|is already visited)/.exec(next.caption);
        if (!m || !frame.current) return null;
        const deeper = m[2] === "isn't visited yet";
        return pick(
          `${frame.current} looks at its neighbor ${m[1]}. What happens?`,
          ["Go deeper", "Skip it"],
          deeper ? "Go deeper" : "Skip it",
          deeper ? `${m[1]} hasn't been visited, so DFS calls itself on ${m[1]}.` : `${m[1]} was visited already.`,
        );
      }
      case "dijkstra": {
        if (next.line === 3 && out && frame.structure.length >= 2) {
          return choose(
            "Which node comes out of the priority queue next?",
            out,
            frame.structure.map((item) => item.split(":")[0]!),
            `${out} has the smallest distance in the queue.`,
          );
        }
        const m = /^(\d+) \+ (\d+) = (\d+)/.exec(next.caption);
        if (!m || !frame.current) return null;
        const improves = next.line === 8;
        const to = improves ? /update ([A-H])$/.exec(next.caption)?.[1] : /^([A-H]) keeps/.exec(next.note)?.[1];
        if (!to) return null;
        return pick(
          `Through ${frame.current}, ${to} costs ${m[1]} + ${m[2]} = ${m[3]}. Does ${to} get a shorter distance?`,
          ["Yes", "No"],
          improves ? "Yes" : "No",
          `${next.caption}.`,
        );
      }
      case "topological-sort": {
        if (next.line === 4 && out && frame.structure.length >= 2) {
          return choose(
            "Which node is added to the order next?",
            out,
            frame.structure,
            `${out} is at the front of the queue.`,
          );
        }
        const m = /^Remove ([A-H]) → ([A-H])/.exec(next.caption);
        if (!m) return null;
        const ready = next.line === 7;
        return pick(
          `Removing the arrow ${m[1]} → ${m[2]}. Is ${m[2]} ready now?`,
          ["Yes", "No"],
          ready ? "Yes" : "No",
          ready ? `That was the last arrow into ${m[2]}.` : `${next.note}, so ${m[2]} still waits.`,
        );
      }
    }
  };
