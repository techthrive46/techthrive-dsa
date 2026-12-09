import type { ListOpKey } from "@/lib/linkedLists";
import type { CodeSet } from "@/lib/code/types";

const CPP = `
 |struct Node {
 |  int value;
 |  Node* next = nullptr;
 |  Node(int v) : value(v) {}
 |};
 |`;

const JAVA = `
 |static class Node {
 |  int value;
 |  Node next;
 |  Node(int v) { value = v; }
 |}
 |`;

const PY = `
 |class Node:
 |    def __init__(self, value):
 |        self.value = value
 |        self.next = None
 |`;

export const LINKED_LISTS_CODE: Record<ListOpKey, CodeSet> = {
  insert: {
    cpp: `${CPP}
0|Node* insert(Node* head, int value, int pos) {
1|  Node* node = new Node(value);
2|  if (pos == 0) {
2|    node->next = head;
2|    return node;
 |  }
3|  Node* curr = head;
4|  for (int i = 0; i < pos - 1; i++) curr = curr->next;
5|  node->next = curr->next;
6|  curr->next = node;
7|  return head;
 |}`,
    java: `${JAVA}
0|static Node insert(Node head, int value, int pos) {
1|  Node node = new Node(value);
2|  if (pos == 0) {
2|    node.next = head;
2|    return node;
 |  }
3|  Node curr = head;
4|  for (int i = 0; i < pos - 1; i++) curr = curr.next;
5|  node.next = curr.next;
6|  curr.next = node;
7|  return head;
 |}`,
    python: `${PY}
0|def insert(head, value, pos):
1|    node = Node(value)
2|    if pos == 0:
2|        node.next = head
2|        return node
3|    curr = head
4|    for _ in range(pos - 1):
4|        curr = curr.next
5|    node.next = curr.next
6|    curr.next = node
7|    return head`,
  },
  delete: {
    cpp: `${CPP}
0|Node* remove(Node* head, int value) {
 |  if (!head) return nullptr;
1|  if (head->value == value) {
1|    Node* rest = head->next;
1|    delete head;
1|    return rest;
 |  }
2|  Node* curr = head;
3|  while (curr->next) {
4|    if (curr->next->value == value) {
5|      Node* gone = curr->next;
5|      curr->next = gone->next;
5|      delete gone;
5|      return head;
 |    }
6|    curr = curr->next;
 |  }
7|  return head;
 |}`,
    java: `${JAVA}
0|static Node delete(Node head, int value) {
 |  if (head == null) return null;
1|  if (head.value == value) return head.next;
2|  Node curr = head;
3|  while (curr.next != null) {
4|    if (curr.next.value == value) {
5|      curr.next = curr.next.next;
5|      return head;
 |    }
6|    curr = curr.next;
 |  }
7|  return head;
 |}`,
    python: `${PY}
0|def delete(head, value):
 |    if head is None:
 |        return None
1|    if head.value == value:
1|        return head.next
2|    curr = head
3|    while curr.next:
4|        if curr.next.value == value:
5|            curr.next = curr.next.next
5|            return head
6|        curr = curr.next
7|    return head`,
  },
  reverse: {
    cpp: `${CPP}
0|Node* reverse(Node* head) {
1|  Node* prev = nullptr;
1|  Node* curr = head;
2|  while (curr) {
3|    Node* next = curr->next;
4|    curr->next = prev;
5|    prev = curr;
5|    curr = next;
 |  }
6|  return prev;
 |}`,
    java: `${JAVA}
0|static Node reverse(Node head) {
1|  Node prev = null;
1|  Node curr = head;
2|  while (curr != null) {
3|    Node next = curr.next;
4|    curr.next = prev;
5|    prev = curr;
5|    curr = next;
 |  }
6|  return prev;
 |}`,
    python: `${PY}
0|def reverse(head):
1|    prev = None
1|    curr = head
2|    while curr:
3|        next_node = curr.next
4|        curr.next = prev
5|        prev = curr
5|        curr = next_node
6|    return prev`,
  },
  cycle: {
    cpp: `${CPP}
0|bool hasCycle(Node* head) {
1|  Node* slow = head;
1|  Node* fast = head;
2|  while (fast && fast->next) {
3|    slow = slow->next;
4|    fast = fast->next->next;
5|    if (slow == fast) return true;
 |  }
6|  return false;
 |}`,
    java: `${JAVA}
0|static boolean hasCycle(Node head) {
1|  Node slow = head;
1|  Node fast = head;
2|  while (fast != null && fast.next != null) {
3|    slow = slow.next;
4|    fast = fast.next.next;
5|    if (slow == fast) return true;
 |  }
6|  return false;
 |}`,
    python: `${PY}
0|def has_cycle(head):
1|    slow = fast = head
2|    while fast and fast.next:
3|        slow = slow.next
4|        fast = fast.next.next
5|        if slow is fast:
5|            return True
6|    return False`,
  },
};
