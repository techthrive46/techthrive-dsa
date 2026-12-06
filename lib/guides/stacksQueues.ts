import type { StructureKey } from "@/lib/stacksQueues";
import type { Guide } from "@/lib/guides/types";

export const STACKS_QUEUES_GUIDES: Record<StructureKey, Guide> = {
  stack: {
    summary:
      "Stack visualized: push and pop from the top, last in, first out (LIFO). O(1) push and pop. Write your own script of operations and watch it run.",
    complexity: [
      { label: "Push", value: "O(1)" },
      { label: "Pop", value: "O(1)" },
      { label: "Peek", value: "O(1)" },
      { label: "Search", value: "O(n)" },
      { label: "Space", value: "O(n)" },
    ],
    whenToUse: [
      "Undo, the browser's back button, and the function call stack.",
      "Matching brackets, evaluating expressions, and depth-first search.",
      "\"Next greater element\" problems, using a monotonic stack.",
    ],
    avoidWhen: ["You need to process items in the order they arrived (use a queue)."],
    interview: [
      {
        q: "How do you check whether brackets are balanced?",
        a: "Push each opening bracket. On a closing bracket, pop and check that it matches. The string is balanced if every pop matches and the stack ends empty.",
      },
      {
        q: "How do you get the minimum of a stack in O(1)?",
        a: "Keep a second stack holding the minimum so far. Push onto it with every push and pop both together, so its top is always the current minimum.",
      },
      {
        q: "How do you build a queue from two stacks?",
        a: "Push onto an \"in\" stack. To dequeue, pop from an \"out\" stack, refilling it from the in stack only when it's empty. Each operation is O(1) amortized.",
      },
    ],
  },

  queue: {
    summary:
      "Queue visualized: enqueue at the back, dequeue from the front, first in, first out (FIFO). O(1) per operation. Script your own operations.",
    complexity: [
      { label: "Enqueue", value: "O(1)" },
      { label: "Dequeue", value: "O(1)", note: "with a circular buffer or linked list" },
      { label: "Peek", value: "O(1)" },
      { label: "Space", value: "O(n)" },
    ],
    whenToUse: [
      "Breadth-first search and level-order traversal.",
      "Task scheduling, print queues, and buffering streams of data.",
      "Sliding-window problems, using a double-ended queue (deque).",
    ],
    avoidWhen: ["You need the most recent item first (use a stack), or the smallest first (use a priority queue)."],
    interview: [
      {
        q: "Why not just remove from the front of an array?",
        a: "Shifting every remaining element makes each dequeue O(n). A circular buffer with head and tail indices, or a linked list, keeps it O(1).",
      },
      {
        q: "In a circular queue, how do you tell full from empty?",
        a: "Keep a count of items, or leave one slot unused: head == tail means empty, and (tail + 1) % capacity == head means full.",
      },
      {
        q: "How do you find the maximum of every sliding window in O(n)?",
        a: "Keep a deque of indices whose values decrease from front to back. Drop indices that leave the window from the front; the front is always the window's maximum.",
      },
    ],
  },
};
