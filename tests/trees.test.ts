import { describe, expect, it } from "vitest";
import { TREE_OPS, TREE_OP_LIST, buildTreeFrames, type BSTSnapshot } from "@/lib/trees";
import { TREE_LIMITS } from "@/lib/inputs";
import { rng, randInt } from "./helpers";

/* ---------- A plain reference BST to compare against ---------- */

type Ref = { value: number; left: Ref | null; right: Ref | null } | null;

function refInsert(node: Ref, value: number): Ref {
  if (!node) return { value, left: null, right: null };
  if (value < node.value) node.left = refInsert(node.left, value);
  else if (value > node.value) node.right = refInsert(node.right, value);
  return node;
}

const refBuild = (values: number[]) => values.reduce<Ref>(refInsert, null);

function refOrder(node: Ref, order: "pre" | "in" | "post", out: number[] = []): number[] {
  if (!node) return out;
  if (order === "pre") out.push(node.value);
  refOrder(node.left, order, out);
  if (order === "in") out.push(node.value);
  refOrder(node.right, order, out);
  if (order === "post") out.push(node.value);
  return out;
}

/* ---------- Reading the visualizer's snapshot ---------- */

/** Walks the snapshot from its root, checking the BST property and that no node is reached twice. */
function inspect(tree: BSTSnapshot) {
  const byId = new Map(tree.nodes.map((n) => [n.id, n]));
  const seen = new Set<string>();
  const inorder: number[] = [];
  let balanced = true;

  const walk = (id: string | null, lo: number, hi: number): number => {
    if (id === null) return 0;
    const node = byId.get(id);
    expect(node, `node ${id} is linked but missing from the snapshot`).toBeDefined();
    expect(seen.has(id), `node ${id} is reachable twice`).toBe(false);
    seen.add(id);
    expect(node!.value).toBeGreaterThan(lo);
    expect(node!.value).toBeLessThan(hi);
    const left = walk(node!.left, lo, node!.value);
    inorder.push(node!.value);
    const right = walk(node!.right, node!.value, hi);
    if (Math.abs(left - right) > 1) balanced = false;
    return 1 + Math.max(left, right);
  };

  const height = walk(tree.rootId, -Infinity, Infinity);
  return { inorder, height, balanced };
}

/* ---------- Inputs ---------- */

function uniqueValues(next: () => number): number[] {
  const size = randInt(next, TREE_LIMITS.minSize, TREE_LIMITS.maxSize);
  const set = new Set<number>();
  while (set.size < size) set.add(randInt(next, TREE_LIMITS.minValue, TREE_LIMITS.maxValue));
  return [...set];
}

const random = rng(3);
const VALUE_SETS: number[][] = [
  [50, 30, 70, 20, 40, 60, 80], // the default
  [10, 20, 30], // AVL default: needs a left rotation
  [30, 20, 10], // needs a right rotation
  [30, 10, 20], // left-right
  [10, 30, 20], // right-left
  [1, 2, 3, 4, 5, 6, 7, 8, 9], // a sorted run: a "linked list" BST
  [99, 98, 97, 96, 95, 94, 93, 92, 91],
  ...Array.from({ length: 40 }, () => uniqueValues(random)),
];

const sorted = (a: number[]) => [...a].sort((x, y) => x - y);

/* ---------- Tests ---------- */

describe("every tree operation", () => {
  it.each(TREE_OP_LIST.map((op) => [op.name, op.key] as const))(
    "%s keeps a valid BST in every frame and highlights real pseudocode lines",
    (_, key) => {
      for (const values of VALUE_SETS) {
        for (const frame of buildTreeFrames(key, values, values[1]!)) {
          inspect(frame.tree);
          expect(frame.line).toBeGreaterThanOrEqual(0);
          expect(frame.line).toBeLessThan(TREE_OPS[key].pseudocode.length);
        }
      }
    },
  );
});

describe("BST Insert", () => {
  it("adds the target to the right place, and ignores a duplicate", () => {
    for (const values of VALUE_SETS) {
      for (const target of [values[0]!, 35, 1, 99]) {
        const last = buildTreeFrames("insert", values, target).at(-1)!;
        const expected = refOrder(refBuild([...values, target]), "in");
        expect(inspect(last.tree).inorder, `[${values}] + ${target}`).toEqual(expected);
      }
    }
  });
});

describe("BST Delete", () => {
  it("removes the target (leaf, one child or two children) and leaves everything else", () => {
    for (const values of VALUE_SETS) {
      for (const target of [...values, 0]) {
        const last = buildTreeFrames("delete", values, target).at(-1)!;
        const expected = sorted(values.filter((v) => v !== target));
        expect(inspect(last.tree).inorder, `[${values}] − ${target}`).toEqual(expected);
      }
    }
  });
});

const TRAVERSALS = [
  { key: "inorder", order: "in" },
  { key: "preorder", order: "pre" },
  { key: "postorder", order: "post" },
] as const;

describe("traversals", () => {
  it.each(TRAVERSALS)("$key visits the nodes in the right order", ({ key, order }) => {
    for (const values of VALUE_SETS) {
      const frames = buildTreeFrames(key, values, null);
      expect(frames.at(-1)!.visited, `[${values}]`).toEqual(refOrder(refBuild(values), order));
      // The output only ever grows: each frame extends the previous one.
      for (let i = 1; i < frames.length; i++) {
        expect(frames[i]!.visited.slice(0, frames[i - 1]!.visited.length)).toEqual(
          frames[i - 1]!.visited,
        );
      }
    }
  });
});

describe("AVL rotations", () => {
  // The AVL page builds a plain BST and shows one rotation at the lowest unbalanced node.

  it("keeps every value, with no node lost or linked twice", () => {
    for (const values of VALUE_SETS) {
      const last = buildTreeFrames("avl", values, null).at(-1)!;
      expect(inspect(last.tree).inorder, `[${values}]`).toEqual(sorted(values));
    }
  });

  it.each([
    [[10, 20, 30]], // right-right: rotate left
    [[30, 20, 10]], // left-left: rotate right
    [[30, 10, 20]], // left-right: rotate left, then right
    [[10, 30, 20]], // right-left: rotate right, then left
    [[50, 30, 70, 20, 40, 60, 80, 10, 5]], // the imbalance is below the root
  ])("balances [%s] with one rotation", (values) => {
    const frames = buildTreeFrames("avl", values, null);
    const { balanced, inorder } = inspect(frames.at(-1)!.tree);
    expect(inorder).toEqual(sorted(values));
    expect(balanced).toBe(true);
    expect(frames.at(-1)!.note).toBe("tree is balanced again");
  });

  it("says so honestly when one rotation isn't enough", () => {
    const last = buildTreeFrames("avl", [1, 2, 3, 4, 5, 6, 7, 8, 9], null).at(-1)!;
    expect(inspect(last.tree).balanced).toBe(false);
    expect(last.note).not.toBe("tree is balanced again");
  });

  it("leaves an already balanced tree alone", () => {
    const frames = buildTreeFrames("avl", [50, 30, 70, 20, 40, 60, 80], null);
    const last = frames.at(-1)!;
    expect(last.caption).toBe("Tree is already height-balanced");
    expect(frames.some((f) => f.tree.nodes.some((n) => n.status === "rotating"))).toBe(false);
  });
});
