export type ListOpKey = "insert" | "delete" | "reverse" | "cycle";

export type ListNodeStatus = "idle" | "active" | "new" | "deleted" | "done";

export type ListNode = {
  id: number;
  value: number;
  /** Id of the node this one points to; `null` is the end of the list. */
  next: number | null;
  status: ListNodeStatus;
  /** Drawn below the row: a new node not linked in yet, or one just unlinked. */
  detached: boolean;
};

export type ListPointer = { label: string; nodeId: number | null };

export type Frame = {
  /** Left-to-right drawing order, which stays put while links change. */
  nodes: ListNode[];
  headId: number | null;
  /** Local variables; a `null` nodeId means the variable is null. */
  pointers: ListPointer[];
  caption: string;
  note: string;
  line: number;
  /** How many links have been followed or changed so far. */
  steps: number;
  result: string | null;
};

export type ListParam = { key: string; label: string; min: number; max: number };

export type ListOpMeta = {
  key: ListOpKey;
  name: string;
  time: string;
  space: string;
  blurb: string;
  pseudocode: string[];
  defaultValues: number[];
  defaultArgs: number[];
  hint: string;
};

export const LIST_OPS: Record<ListOpKey, ListOpMeta> = {
  insert: {
    key: "insert",
    name: "Linked List Insert",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "Inserting into a linked list never shifts elements. Walk to the node just before the target position, point the new node at the rest of the list, then point that previous node at the new one. The order of those two link changes matters: swap them and the rest of the list is lost.",
    pseudocode: [
      "insert(head, value, pos)",
      "  node = new Node(value)",
      "  if pos == 0: node.next = head; return node",
      "  curr = head",
      "  repeat pos - 1 times: curr = curr.next",
      "  node.next = curr.next",
      "  curr.next = node",
      "  return head",
    ],
    defaultValues: [12, 25, 40, 58],
    defaultArgs: [33, 2],
    hint: "Position 0 inserts at the head; the list's length inserts at the tail.",
  },
  delete: {
    key: "delete",
    name: "Linked List Delete",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "To delete a value, stop at the node just before it and point that node past it. Nothing else moves. Deleting the head is the special case: there is no previous node, so the head itself moves forward.",
    pseudocode: [
      "delete(head, value)",
      "  if head.value == value: return head.next",
      "  curr = head",
      "  while curr.next != null",
      "    if curr.next.value == value",
      "      curr.next = curr.next.next; return head",
      "    curr = curr.next",
      "  return head",
    ],
    defaultValues: [12, 25, 40, 58],
    defaultArgs: [40],
    hint: "Deletes the first node holding the value. Try the first value, or one that isn't there.",
  },
  reverse: {
    key: "reverse",
    name: "Reverse a Linked List",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "Walk the list once and flip each arrow to point backwards. Three pointers are enough: prev is the part already reversed, curr is the node being flipped, and next remembers the rest of the list before its only link is overwritten. One of the most asked interview questions.",
    pseudocode: [
      "reverse(head)",
      "  prev = null, curr = head",
      "  while curr != null",
      "    next = curr.next",
      "    curr.next = prev",
      "    prev = curr, curr = next",
      "  return prev",
    ],
    defaultValues: [12, 25, 40, 58],
    defaultArgs: [],
    hint: "Watch the arrows, not the values: the nodes never move.",
  },
  cycle: {
    key: "cycle",
    name: "Detect a Cycle",
    time: "O(n)",
    space: "O(1)",
    blurb:
      "Floyd's tortoise and hare: slow moves one node at a time, fast moves two. If the list ends, fast reaches null. If it loops, both end up inside the loop and fast closes the gap by one node per step, so they must meet.",
    pseudocode: [
      "hasCycle(head)",
      "  slow = head, fast = head",
      "  while fast != null and fast.next != null",
      "    slow = slow.next",
      "    fast = fast.next.next",
      "    if slow == fast: return true",
      "  return false",
    ],
    defaultValues: [12, 25, 40, 58, 71],
    defaultArgs: [1],
    hint: "The last node links back to this index. Use -1 for no cycle.",
  },
};

export const LIST_OP_LIST = Object.values(LIST_OPS);

/** The extra inputs an operation takes, with the ranges allowed for a list of this size. */
export function listParams(op: ListOpKey, size: number): ListParam[] {
  switch (op) {
    case "insert":
      return [
        { key: "value", label: "Value", min: 1, max: 99 },
        { key: "position", label: "Position", min: 0, max: size },
      ];
    case "delete":
      return [{ key: "value", label: "Value", min: 1, max: 99 }];
    case "reverse":
      return [];
    case "cycle":
      return [{ key: "cycleTo", label: "Last links to", min: -1, max: size - 1 }];
  }
}

/** Returns an error message, or null when the arguments suit a list of this size. */
export function checkListArgs(op: ListOpKey, size: number, args: number[]): string | null {
  const params = listParams(op, size);
  if (args.length !== params.length) return `Expected ${params.length} extra values.`;
  for (const [i, p] of params.entries()) {
    const n = args[i]!;
    if (!Number.isInteger(n) || n < p.min || n > p.max) {
      return `${p.label} must be an integer from ${p.min} to ${p.max}.`;
    }
  }
  return null;
}

/** Input from a shared link: anything missing or out of range falls back to the default run. */
export function listInputOrDefault(op: ListOpKey, values?: number[], args?: number[]) {
  const meta = LIST_OPS[op];
  const list = values ?? meta.defaultValues;
  const wanted = args ?? meta.defaultArgs;
  if (checkListArgs(op, list.length, wanted) === null) return { values: list, args: wanted };
  if (checkListArgs(op, list.length, meta.defaultArgs) === null) {
    return { values: list, args: meta.defaultArgs };
  }
  return { values: meta.defaultValues, args: meta.defaultArgs };
}

export function buildListFrames(op: ListOpKey, values: number[], args: number[]): Frame[] {
  const frames: Frame[] = [];
  let nodes: ListNode[] = values.map((value, i) => ({
    id: i,
    value,
    next: i + 1 < values.length ? i + 1 : null,
    status: "idle",
    detached: false,
  }));
  let headId: number | null = 0;
  let pointers: ListPointer[] = [];
  let steps = 0;
  let result: string | null = null;

  const node = (id: number) => nodes.find((n) => n.id === id)!;
  const mark = (id: number, status: ListNodeStatus) => {
    node(id).status = status;
  };
  /** Highlights just these nodes, leaving finished and special ones alone. */
  const focus = (...ids: (number | null)[]) => {
    for (const n of nodes) {
      if (n.status === "active") n.status = "idle";
      if (ids.includes(n.id) && n.status === "idle") n.status = "active";
    }
  };
  const push = (caption: string, note: string, line: number) => {
    frames.push({
      nodes: nodes.map((n) => ({ ...n })),
      headId,
      pointers: pointers.map((p) => ({ ...p })),
      caption,
      note,
      line,
      steps,
      result,
    });
  };

  if (op === "insert") {
    const [value, pos] = args as [number, number];
    push("Starting list", `insert ${value} at position ${pos}`, 0);

    const fresh: ListNode = { id: values.length, value, next: null, status: "new", detached: true };
    nodes = [...nodes.slice(0, pos), fresh, ...nodes.slice(pos)];
    pointers = [{ label: "node", nodeId: fresh.id }];
    push(`Create a node holding ${value}`, "nothing points to it yet", 1);

    if (pos === 0) {
      fresh.next = headId;
      steps++;
      push(`Point ${value} at the old head`, "node.next = head", 2);
      headId = fresh.id;
      fresh.detached = false;
      result = `head is ${value}`;
      push(`${value} is the new head`, "no walking needed: O(1)", 2);
      return frames;
    }

    let curr = 0;
    const show = () => {
      pointers = [{ label: "curr", nodeId: curr }, { label: "node", nodeId: fresh.id }];
      focus(curr);
    };
    show();
    push(`Start at ${node(curr).value}`, "curr = head", 3);
    for (let i = 0; i < pos - 1; i++) {
      curr = node(curr).next!;
      steps++;
      show();
      push(`Move to ${node(curr).value}`, "curr = curr.next", 4);
    }
    push(`Stop at ${node(curr).value}`, `the node just before position ${pos}`, 4);

    fresh.next = node(curr).next;
    steps++;
    const rest = fresh.next === null ? "null" : String(node(fresh.next).value);
    push(`Point ${value} at ${rest}`, "node.next = curr.next", 5);

    node(curr).next = fresh.id;
    fresh.detached = false;
    steps++;
    push(`Point ${node(curr).value} at ${value}`, "curr.next = node", 6);

    pointers = [];
    focus();
    result = `inserted at ${pos}`;
    push(`${value} is in the list`, "no other node moved", 7);
    return frames;
  }

  if (op === "delete") {
    const [value] = args as [number];
    push("Starting list", `delete ${value}`, 0);

    const remove = (id: number) => {
      mark(id, "deleted");
      node(id).detached = true;
    };
    const drop = (id: number) => {
      nodes = nodes.filter((n) => n.id !== id);
    };

    focus(headId);
    push(`Is the head ${value}?`, `head holds ${node(0).value}`, 1);
    if (node(0).value === value) {
      headId = node(0).next;
      remove(0);
      steps++;
      push(`Move the head past ${value}`, "head = head.next", 1);
      drop(0);
      result = "deleted";
      push(`Deleted ${value}`, "the list has a new head", 1);
      return frames;
    }

    let curr = 0;
    const show = () => {
      pointers = [{ label: "curr", nodeId: curr }];
      focus(curr, node(curr).next);
    };
    show();
    push(`Start at ${node(curr).value}`, "curr = head", 2);
    while (node(curr).next !== null) {
      const ahead = node(curr).next!;
      push(`Is the next node ${value}?`, `it holds ${node(ahead).value}`, 4);
      if (node(ahead).value === value) {
        node(curr).next = node(ahead).next;
        remove(ahead);
        steps++;
        push(`Point ${node(curr).value} past ${value}`, "curr.next = curr.next.next", 5);
        drop(ahead);
        pointers = [];
        focus();
        result = "deleted";
        push(`Deleted ${value}`, "nothing points to it any more", 5);
        return frames;
      }
      curr = ahead;
      steps++;
      show();
      push(`Move to ${node(curr).value}`, "curr = curr.next", 6);
    }
    pointers = [];
    focus();
    result = "not found";
    push(`${value} is not in the list`, "reached the end", 7);
    return frames;
  }

  if (op === "reverse") {
    push("Starting list", "every arrow points right", 0);
    let prev: number | null = null;
    let curr: number | null = headId;
    const name = (id: number | null) => (id === null ? "null" : String(node(id).value));

    pointers = [{ label: "prev", nodeId: prev }, { label: "curr", nodeId: curr }];
    focus(curr);
    push("Set up the pointers", `prev = null, curr = ${name(curr)}`, 1);
    while (curr !== null) {
      const next: number | null = node(curr).next;
      pointers = [
        { label: "prev", nodeId: prev },
        { label: "curr", nodeId: curr },
        { label: "next", nodeId: next },
      ];
      push(`Remember ${name(next)}`, "next = curr.next", 3);

      node(curr).next = prev;
      steps++;
      push(`Flip ${name(curr)} to point at ${name(prev)}`, "curr.next = prev", 4);

      mark(curr, "done");
      prev = curr;
      curr = next;
      pointers = [{ label: "prev", nodeId: prev }, { label: "curr", nodeId: curr }];
      focus(curr);
      push("Step forward", `prev = ${name(prev)}, curr = ${name(curr)}`, 5);
    }
    headId = prev;
    pointers = [];
    result = `head is ${name(prev)}`;
    push("Reversed!", `${name(prev)} is the new head`, 6);
    return frames;
  }

  const [cycleTo] = args as [number];
  const tail = nodes[nodes.length - 1]!;
  if (cycleTo >= 0) tail.next = nodes[cycleTo]!.id;
  push(
    "Starting list",
    cycleTo >= 0 ? `${tail.value} links back to ${node(cycleTo).value}` : "the last node points to null",
    0,
  );

  let slow = 0;
  let fast: number | null = 0;
  const show = () => {
    pointers = [{ label: "slow", nodeId: slow }, { label: "fast", nodeId: fast }];
    focus(slow, fast);
  };
  show();
  push("Both start at the head", `slow and fast at ${node(0).value}`, 1);
  while (fast !== null && node(fast).next !== null) {
    slow = node(slow).next!;
    steps++;
    show();
    push(`slow moves to ${node(slow).value}`, "one step", 3);

    const mid: number = node(fast).next!;
    fast = node(mid).next;
    steps += 2;
    show();
    push(`fast moves to ${fast === null ? "null" : node(fast).value}`, "two steps", 4);

    if (slow === fast) {
      mark(slow, "done");
      result = "cycle";
      push(`They meet at ${node(slow).value}`, "same node, so there is a cycle", 5);
      return frames;
    }
    push("Have they met?", "different nodes, keep going", 5);
  }
  result = "no cycle";
  push("No cycle", "fast ran off the end", 6);
  return frames;
}

/** Values in list order, following links from the head; stops if it comes back around. */
export function listValues(frame: Pick<Frame, "nodes" | "headId">): number[] {
  const out: number[] = [];
  const seen = new Set<number>();
  let id = frame.headId;
  while (id !== null && !seen.has(id)) {
    seen.add(id);
    const n = frame.nodes.find((x) => x.id === id)!;
    out.push(n.value);
    id = n.next;
  }
  return out;
}

export function randomListInput(op: ListOpKey): { values: number[]; args: number[] } {
  const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
  const unique = new Set<number>();
  const size = int(4, 6);
  while (unique.size < size) unique.add(int(1, 99));
  const values = [...unique];
  const args =
    op === "delete"
      ? [Math.random() < 0.8 ? values[int(0, size - 1)]! : int(1, 99)]
      : listParams(op, size).map((p) => int(p.min, p.max));
  return { values, args };
}
