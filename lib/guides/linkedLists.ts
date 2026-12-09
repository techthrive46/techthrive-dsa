import type { ListOpKey } from "@/lib/linkedLists";
import type { Guide } from "@/lib/guides/types";

export const LINKED_LIST_GUIDES: Record<ListOpKey, Guide> = {
  insert: {
    summary:
      "Linked list insertion visualized: at the head, tail or any position. See why the order of the two link changes matters. O(1) once you're there.",
    complexity: [
      { label: "At the head", value: "O(1)" },
      { label: "At a position", value: "O(n)", note: "walking there; the linking itself is O(1)" },
      { label: "At the tail", value: "O(n)", note: "O(1) if you keep a tail pointer" },
      { label: "Extra space", value: "O(1)" },
    ],
    whenToUse: [
      "You add and remove at the front often, as in stacks and queues.",
      "You already hold the node before the spot, so there's no walk.",
    ],
    avoidWhen: [
      "You need fast access by index (use an array).",
      "You mostly append and read in order: arrays are faster because their memory is contiguous.",
    ],
    interview: [
      {
        q: "Why set node.next before curr.next?",
        a: "curr.next is the only link to the rest of the list. Overwrite it first and those nodes can't be reached. Saving it in node.next keeps the list connected.",
      },
      {
        q: "Array or linked list: which inserts faster?",
        a: "At the front, the linked list: O(1) against O(n) shifting. In the middle both are O(n): the list spends it walking, the array spends it shifting.",
      },
      {
        q: "What is a dummy node and why use one?",
        a: "A placeholder placed before the head. Every real node then has a previous node, so inserting or deleting at the head needs no special case.",
      },
    ],
  },
  delete: {
    summary:
      "Linked list deletion visualized: find the node before the target and point it past. Covers deleting the head and values that aren't there.",
    complexity: [
      { label: "Delete the head", value: "O(1)" },
      { label: "Delete by value", value: "O(n)", note: "you have to find it first" },
      { label: "Given the previous node", value: "O(1)" },
      { label: "Extra space", value: "O(1)" },
    ],
    whenToUse: [
      "Frequent removals while you walk the list.",
      "LRU caches, which pair a doubly linked list with a hash map for O(1) removal.",
    ],
    avoidWhen: ["You delete by index a lot and the list is long: every delete starts with a walk."],
    note: "Only the first node holding the value is deleted.",
    interview: [
      {
        q: "How do you delete a node given only a pointer to that node?",
        a: "Copy the next node's value into it, then delete the next node instead. It can't work for the tail, which has no next node.",
      },
      {
        q: "How do you remove the nth node from the end in one pass?",
        a: "Start two pointers at a dummy node before the head. Move one n + 1 steps ahead, then move both until it reaches null. The other is just before the node to remove.",
      },
      {
        q: "Why does a doubly linked list make deletion easier?",
        a: "Each node knows its previous node, so given a node you can unlink it in O(1) without walking from the head.",
      },
    ],
  },
  reverse: {
    summary:
      "Reverse a linked list, visualized: flip every arrow using prev, curr and next pointers. O(n) time, O(1) space, and a favourite interview question.",
    complexity: [
      { label: "Time", value: "O(n)", note: "each node is visited once" },
      { label: "Space, iterative", value: "O(1)" },
      { label: "Space, recursive", value: "O(n)", note: "one call per node on the call stack" },
    ],
    whenToUse: [
      "Checking whether a list is a palindrome: reverse the second half and compare.",
      "Reversing in groups of k, reordering lists, and adding numbers stored as lists.",
    ],
    avoidWhen: ["Other code still relies on the original order, because this changes the list in place."],
    interview: [
      {
        q: "Why do you need three pointers?",
        a: "curr is the node being flipped, prev is what it should point to, and next saves the rest of the list, because flipping curr.next would otherwise lose it.",
      },
      {
        q: "What do you return at the end, and why?",
        a: "prev. The loop stops when curr is null, and at that moment prev is the old last node, which is the new head.",
      },
      {
        q: "How does the recursive version work?",
        a: "Reverse the rest of the list first, then set head.next.next = head and head.next = null. It returns the new head but uses O(n) stack space.",
      },
    ],
  },
  cycle: {
    summary:
      "Detect a loop in a linked list with Floyd's tortoise and hare, visualized. Slow moves one step, fast moves two, and they meet only if there's a cycle.",
    complexity: [
      { label: "Time", value: "O(n)" },
      { label: "Space", value: "O(1)", note: "a hash set of visited nodes would take O(n)" },
    ],
    whenToUse: [
      "Checking a list for corruption before walking it.",
      "\"Find the duplicate number\" and \"happy number\", which are cycles in disguise.",
    ],
    avoidWhen: ["You also need to know every node visited: a hash set is simpler, if you can afford the memory."],
    interview: [
      {
        q: "Why must fast and slow meet if there's a cycle?",
        a: "Once both are in the loop, fast gains exactly one node on slow each step. The gap shrinks by one until it reaches zero, so fast can't jump over slow.",
      },
      {
        q: "How do you find where the cycle starts?",
        a: "After they meet, move one pointer back to the head. Advance both one step at a time, and the node where they meet again is the start of the cycle.",
      },
      {
        q: "How do you find the middle of a list with the same idea?",
        a: "Run slow and fast together on a list with no cycle. When fast reaches the end, slow is at the middle.",
      },
    ],
  },
};
