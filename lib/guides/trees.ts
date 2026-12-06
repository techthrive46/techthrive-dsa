import type { TreeOpKey } from "@/lib/trees";
import type { Guide } from "@/lib/guides/types";

const TRAVERSAL_COMPLEXITY: Guide["complexity"] = [
  { label: "Time", value: "O(n)", note: "every node is visited once" },
  { label: "Space", value: "O(h)", note: "recursion stack: O(log n) balanced, O(n) skewed" },
];

export const TREE_GUIDES: Record<TreeOpKey, Guide> = {
  insert: {
    summary:
      "BST Insert visualized: walk left or right from the root until you reach the empty spot for the new value. O(log n) when balanced, O(n) when skewed.",
    complexity: [
      { label: "Balanced", value: "O(log n)" },
      { label: "Skewed (worst)", value: "O(n)", note: "e.g. inserting sorted values" },
      { label: "Space", value: "O(h)", note: "recursive; O(1) iterative" },
    ],
    whenToUse: [
      "Keeping data sorted while you keep inserting and searching.",
      "Ordered maps and sets (balanced versions power C++ std::map and Java TreeMap).",
    ],
    avoidWhen: [
      "Input may arrive sorted and the tree doesn't rebalance: use an AVL or red-black tree.",
      "You only need lookups, not order: a hash table is O(1) on average.",
    ],
    interview: [
      {
        q: "What happens if you insert values in sorted order?",
        a: "Each value goes to the right of the previous one, the tree becomes a linked list, and every operation becomes O(n). Self-balancing trees prevent this.",
      },
      {
        q: "How do you check whether a binary tree is a valid BST?",
        a: "Recurse with an allowed (min, max) range for each node. Comparing a node only with its direct children misses violations deeper down.",
      },
      {
        q: "How can you handle duplicate values?",
        a: "Ignore them (as this visualizer does), store a count in the node, or consistently send them to one side.",
      },
    ],
  },

  delete: {
    summary:
      "BST Delete visualized: remove a leaf, splice out a one-child node, or copy in the inorder successor. O(log n) when balanced, O(n) when skewed.",
    complexity: [
      { label: "Balanced", value: "O(log n)" },
      { label: "Skewed (worst)", value: "O(n)" },
      { label: "Space", value: "O(h)", note: "recursive; O(1) iterative" },
    ],
    whenToUse: ["Maintaining a sorted set or map that changes over time."],
    avoidWhen: ["Lots of deletes on a tree that never rebalances: it can drift into a lopsided shape."],
    interview: [
      {
        q: "What are the three cases when deleting from a BST?",
        a: "A leaf is just removed. A node with one child is replaced by that child. A node with two children takes its inorder successor's value, then the successor is deleted instead.",
      },
      {
        q: "Why use the inorder successor?",
        a: "It's the next larger value, so putting it in the node keeps everything on the left smaller and everything on the right larger. The inorder predecessor works too.",
      },
      {
        q: "Why is deleting the successor always easy?",
        a: "The successor is the leftmost node of the right subtree, so it has no left child. Removing it is always the leaf or one-child case.",
      },
    ],
  },

  inorder: {
    summary:
      "Inorder Traversal visualized: left subtree, then the node, then the right subtree. On a BST it visits values in sorted order. O(n) time.",
    complexity: TRAVERSAL_COMPLEXITY,
    whenToUse: [
      "Getting a BST's values in sorted order.",
      "Finding the k-th smallest value, or checking that a tree is a valid BST.",
    ],
    avoidWhen: ["You need parents before children (use preorder) or children before parents (use postorder)."],
    interview: [
      {
        q: "How do you find the k-th smallest element in a BST?",
        a: "Do an inorder traversal and stop at the k-th node you visit.",
      },
      {
        q: "How do you do an inorder traversal without recursion?",
        a: "Use a stack: push left children all the way down, pop and visit a node, then move to its right child and repeat. Morris traversal does it with O(1) extra space.",
      },
    ],
  },

  preorder: {
    summary:
      "Preorder Traversal visualized: visit the node first, then its left subtree, then its right. Used to copy and serialize trees. O(n) time.",
    complexity: TRAVERSAL_COMPLEXITY,
    whenToUse: [
      "Copying a tree, or saving it to a string and rebuilding it later.",
      "Printing prefix expressions from an expression tree.",
    ],
    avoidWhen: ["You need sorted output from a BST (use inorder)."],
    interview: [
      {
        q: "How do you serialize and deserialize a binary tree?",
        a: "Write a preorder traversal with a marker for each empty child. To rebuild, read the values back in the same order with the same recursion.",
      },
      {
        q: "Can you rebuild a tree from its preorder and inorder traversals?",
        a: "Yes, if values are unique. The first preorder value is the root, and its position in the inorder list splits the left and right subtrees. For a BST, preorder alone is enough.",
      },
    ],
  },

  postorder: {
    summary:
      "Postorder Traversal visualized: left subtree, right subtree, then the node, so children always come before parents. O(n) time, O(h) space.",
    complexity: TRAVERSAL_COMPLEXITY,
    whenToUse: [
      "Deleting or freeing a tree.",
      "Anything that needs children's results first: height, size, evaluating postfix expressions.",
    ],
    avoidWhen: ["You need sorted output from a BST (use inorder)."],
    interview: [
      {
        q: "Why use postorder to delete a tree?",
        a: "Children are freed before their parent, so you never lose the only pointer to a subtree you haven't freed yet.",
      },
      {
        q: "How do you compute the height of a tree?",
        a: "height(node) = 1 + max(height(left), height(right)), with an empty tree having height 0. It's a postorder computation because the children are measured first.",
      },
    ],
  },

  avl: {
    summary:
      "AVL rotations visualized: find a node whose subtrees differ in height by more than one, then rotate it back into balance. O(1) per rotation.",
    complexity: [
      { label: "One rotation", value: "O(1)" },
      { label: "AVL search / insert / delete", value: "O(log n)" },
      { label: "Height", value: "≤ ~1.44 log₂ n" },
    ],
    whenToUse: ["Ordered data that's read far more often than it changes, where you need guaranteed O(log n) lookups."],
    avoidWhen: ["Write-heavy workloads: red-black trees rotate less on inserts and deletes."],
    note: "This page builds a plain BST from your values, then fixes the lowest unbalanced node. A real AVL tree rotates after every insert, so it never gets more than one level out of balance.",
    interview: [
      {
        q: "What are the four rotation cases?",
        a: "Left-left: rotate right. Right-right: rotate left. Left-right: rotate the left child left, then the node right. Right-left: rotate the right child right, then the node left.",
      },
      {
        q: "What is a balance factor?",
        a: "The difference between a node's right and left subtree heights. An AVL tree keeps it at −1, 0 or 1 for every node.",
      },
      {
        q: "AVL tree or red-black tree?",
        a: "AVL trees are more strictly balanced, so lookups are slightly faster. Red-black trees do fewer rotations on changes, which is why std::map and Java's TreeMap use them.",
      },
    ],
  },
};
