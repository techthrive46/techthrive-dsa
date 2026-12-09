"use client";

import { motion } from "framer-motion";
import type { Frame, ListNode, ListNodeStatus } from "@/lib/linkedLists";

const SLOT = 92;
const PAD = 46;
const W = 52;
const H = 40;
const ROW_Y = 84;
const DETACHED_Y = 200;

const FILL: Record<ListNodeStatus, string> = {
  idle: "var(--card)",
  active: "color-mix(in oklab, var(--bar-compare) 35%, var(--card))",
  new: "color-mix(in oklab, var(--bar-pivot) 30%, var(--card))",
  deleted: "color-mix(in oklab, var(--bar-swap) 30%, var(--card))",
  done: "color-mix(in oklab, var(--bar-sorted) 30%, var(--card))",
};

/** Nodes hold their place while the arrows between them change. */
export function LinkedListCanvas({ frame, tall }: { frame: Frame; tall: boolean }) {
  const { nodes, headId, pointers } = frame;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const slotOf = new Map(nodes.map((n, i) => [n.id, i]));
  const slot = (n: ListNode) => slotOf.get(n.id)!;
  const x = (n: ListNode) => PAD + slot(n) * SLOT + SLOT / 2;
  const y = (n: ListNode) => (n.detached ? DETACHED_Y : ROW_Y);
  const width = PAD * 2 + nodes.length * SLOT;
  const height = tall ? 250 : 170;

  /** A null link leaves the end of the row, or goes left once the list is being reversed. */
  const nullDir = (n: ListNode) => (nodes.some((m) => !m.detached && slot(m) > slot(n)) ? -1 : 1);

  const linkPath = (from: ListNode): string | null => {
    const [fx, fy] = [x(from), y(from)];
    if (from.next === null) {
      if (from.detached) return null;
      const dir = nullDir(from);
      return `M ${fx + dir * (W / 2)} ${fy} h ${dir * 20}`;
    }
    const to = byId.get(from.next)!;
    const [tx, ty] = [x(to), y(to)];
    if (to.id === from.id) {
      return `M ${fx - 12} ${fy - H / 2} C ${fx - 34} ${fy - 72}, ${fx + 34} ${fy - 72}, ${fx + 12} ${fy - H / 2 - 2}`;
    }
    const lo = Math.min(slot(from), slot(to));
    const hi = Math.max(slot(from), slot(to));
    const blocked = nodes.some((n, i) => i > lo && i < hi && !n.detached);
    if (fy === ty && blocked) {
      return `M ${fx} ${fy - H / 2} C ${fx} 8, ${tx} 8, ${tx} ${ty - H / 2 - 2}`;
    }
    const dir = tx > fx ? 1 : -1;
    // Two neighbours pointing at each other (a two-node loop) get one arrow above the other.
    const shift = to.next === from.id ? dir * -7 : 0;
    return `M ${fx + dir * (W / 2)} ${fy + shift} L ${tx - dir * (W / 2 + 2)} ${ty + shift}`;
  };

  const labelsFor = (id: number) => [
    ...(headId === id ? ["head"] : []),
    ...pointers.filter((p) => p.nodeId === id).map((p) => p.label),
  ];
  const description = nodes
    .map((n) => `${n.value} points to ${n.next === null ? "null" : byId.get(n.next)!.value}`)
    .join(", ");

  return (
    <div className="paper-sheet min-w-0 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          linked list
        </p>
        <p className="script-note text-base text-primary sm:text-lg">follow the arrows</p>
      </div>

      <div className="mt-2 overflow-x-auto">
        <svg
          role="img"
          aria-label={`Linked list: ${description}`}
          viewBox={`0 0 ${width} ${height}`}
          className="mx-auto block w-full"
          style={{ minWidth: width * 0.82, maxWidth: width * 1.25 }}
        >
          <defs>
            <marker
              id="list-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink)" />
            </marker>
          </defs>

          {nodes.map((n) => {
            const d = linkPath(n);
            if (!d) return null;
            return (
              <g key={n.id}>
                <path
                  d={d}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth={2}
                  markerEnd="url(#list-arrow)"
                />
                {n.next === null ? (
                  <text
                    x={x(n) + nullDir(n) * (W / 2 + 38)}
                    y={y(n) + 4}
                    textAnchor="middle"
                    className="fill-muted-foreground font-mono text-[12px]"
                  >
                    null
                  </text>
                ) : null}
              </g>
            );
          })}

          {nodes.map((n) => (
            <motion.g
              key={n.id}
              initial={false}
              animate={{ x: x(n), y: y(n) }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <rect
                x={-W / 2}
                y={-H / 2}
                width={W}
                height={H}
                rx={7}
                fill={FILL[n.status]}
                stroke="var(--ink)"
                strokeWidth={1.5}
                strokeDasharray={n.detached ? "5 4" : undefined}
              />
              <text y={6} textAnchor="middle" className="fill-foreground font-mono text-[17px] font-bold">
                {n.value}
              </text>
              {labelsFor(n.id).map((label, i) => (
                <text
                  key={label}
                  y={H / 2 + 18 + i * 16}
                  textAnchor="middle"
                  className="fill-primary font-mono text-[13px] font-bold"
                >
                  {label}
                </text>
              ))}
            </motion.g>
          ))}
        </svg>
      </div>

      <div className="mt-1 flex min-h-7 flex-wrap gap-2 font-mono text-xs">
        {pointers.map((p) => (
          <span key={p.label} className="rounded-md border border-border bg-background/60 px-2 py-1">
            {p.label} = {p.nodeId === null ? "null" : byId.get(p.nodeId)?.value}
          </span>
        ))}
      </div>
    </div>
  );
}
