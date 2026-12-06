import { describe, expect, it } from "vitest";
import {
  STRUCTURES,
  buildStructureFrames,
  parseScript,
  randomScript,
  scriptToText,
  type Operation,
  type StructureKey,
} from "@/lib/stacksQueues";

/** What the structure should hold after the script, using plain arrays. */
function simulate(structure: StructureKey, ops: Operation[]): number[] {
  const out: number[] = [];
  for (const op of ops) {
    if (op.type === "push" || op.type === "enqueue") out.push(op.value);
    else if (op.type === "pop") out.pop();
    else out.shift();
  }
  return out;
}

const SCRIPTS: Record<StructureKey, string[]> = {
  stack: [
    "push 5, push 3, pop",
    "pop", // pop on an empty stack must not crash
    "push 1, push 2, push 3, pop, pop, pop, pop, push 9",
    "push 99, push 1, push 50, pop, push 7, push 8, pop, pop, pop, pop, pop, push 4",
  ],
  queue: [
    "enqueue 5, enqueue 3, dequeue",
    "dequeue",
    "enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, dequeue, dequeue, enqueue 9",
    "enqueue 99, enqueue 1, dequeue, enqueue 50, enqueue 7, dequeue, dequeue, enqueue 8",
  ],
};

describe.each(["stack", "queue"] as const)("%s", (structure) => {
  it.each(SCRIPTS[structure])("runs \"%s\" correctly", (text) => {
    const parsed = parseScript(structure, text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const frames = buildStructureFrames(structure, parsed.ops);
    expect(frames.at(-1)!.elements.map((e) => e.value)).toEqual(simulate(structure, parsed.ops));
    for (const frame of frames) {
      expect(frame.line).toBeGreaterThanOrEqual(0);
      expect(frame.line).toBeLessThan(STRUCTURES[structure].pseudocode.length);
      expect(new Set(frame.elements.map((e) => e.id)).size).toBe(frame.elements.length);
    }
  });

  it("matches a plain array on 200 random scripts", () => {
    for (let i = 0; i < 200; i++) {
      const ops = randomScript(structure);
      const last = buildStructureFrames(structure, ops).at(-1)!;
      expect(last.elements.map((e) => e.value)).toEqual(simulate(structure, ops));
    }
  });

  it("turns a script into text and back without changing it", () => {
    for (let i = 0; i < 50; i++) {
      const ops = randomScript(structure);
      const back = parseScript(structure, scriptToText(structure, ops));
      expect(back).toEqual({ ok: true, ops });
    }
  });
});

describe("parseScript", () => {
  it("accepts any capitalisation and extra spaces", () => {
    expect(parseScript("stack", "  PUSH 4 ,Pop,  push   7 ")).toEqual({
      ok: true,
      ops: [{ type: "push", value: 4 }, { type: "pop" }, { type: "push", value: 7 }],
    });
  });

  it.each([
    { structure: "stack", text: "", why: "no operations" },
    { structure: "stack", text: Array(13).fill("pop").join(","), why: "more than 12 operations" },
    { structure: "stack", text: "push 0", why: "a value below 1" },
    { structure: "stack", text: "push 100", why: "a value above 99" },
    { structure: "stack", text: "push 2.5", why: "a decimal" },
    { structure: "stack", text: "enqueue 3", why: "a queue word on a stack" },
    { structure: "queue", text: "push 3", why: "a stack word on a queue" },
    { structure: "queue", text: "dequeue 3", why: "a value on a remove" },
  ] as const)("rejects $structure script $text ($why)", ({ structure, text }) => {
    expect(parseScript(structure, text).ok).toBe(false);
  });
});
