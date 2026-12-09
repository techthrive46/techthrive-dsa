"use client";

import { motion } from "framer-motion";
import type { EdgeStatus, GraphFrame, GraphMeta, NodeStatus } from "@/lib/graphs";

const W = 440;
const H = 300;
const CX = W / 2;
const CY = H / 2;
const RX = 160;
const RY = 105;
const R = 19;

const NODE_FILL: Record<NodeStatus, string> = {
  idle: "var(--card)",
  queued: "color-mix(in oklab, var(--bar-compare) 30%, var(--card))",
  current: "color-mix(in oklab, var(--bar-compare) 70%, var(--card))",
  visited: "color-mix(in oklab, var(--bar-sorted) 35%, var(--card))",
};

const EDGE_STYLE: Record<EdgeStatus, { stroke: string; width: number; dash?: string }> = {
  idle: { stroke: "color-mix(in oklab, var(--ink) 40%, transparent)", width: 1.6 },
  checking: { stroke: "var(--bar-compare)", width: 3.5 },
  tree: { stroke: "var(--primary)", width: 3 },
  used: { stroke: "color-mix(in oklab, var(--ink) 18%, transparent)", width: 1.4, dash: "4 4" },
};

/** Nodes sit on an ellipse, so a straight edge never passes through another node. */
function layout(ids: string[]) {
  const pos = new Map<string, { x: number; y: number }>();
  ids.forEach((id, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / ids.length;
    pos.set(id, { x: CX + RX * Math.cos(angle), y: CY + RY * Math.sin(angle) });
  });
  return pos;
}

export function GraphCanvas({ frame, meta }: { frame: GraphFrame; meta: GraphMeta }) {
  const pos = layout(frame.nodes.map((n) => n.id));
  const p = (id: string) => pos.get(id)!;
  const description = frame.edges
    .map((e) => `${e.from}${frame.directed ? " to " : "-"}${e.to}${e.weight !== null ? ` (${e.weight})` : ""}`)
    .join(", ");

  return (
    <div className="paper-sheet min-w-0 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          {frame.directed ? "directed graph" : meta.weighted ? "weighted graph" : "graph"}
        </p>
        <p className="script-note text-base text-primary sm:text-lg">badges show {meta.badgeLabel}</p>
      </div>

      <svg
        role="img"
        aria-label={`Graph with edges ${description}`}
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto mt-2 block w-full max-w-[560px]"
      >
        <defs>
          {(["idle", "checking", "tree", "used"] as const).map((s) => (
            <marker
              key={s}
              id={`graph-arrow-${s}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={EDGE_STYLE[s].stroke} />
            </marker>
          ))}
        </defs>

        {frame.edges.map((e) => {
          const [a, b] = [p(e.from), p(e.to)];
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const [ux, uy] = [(b.x - a.x) / len, (b.y - a.y) / len];
          const end = frame.directed ? R + 4 : R;
          const style = EDGE_STYLE[e.status];
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          return (
            <g key={e.id}>
              <line
                x1={a.x + ux * R}
                y1={a.y + uy * R}
                x2={b.x - ux * end}
                y2={b.y - uy * end}
                stroke={style.stroke}
                strokeWidth={style.width}
                strokeDasharray={style.dash}
                strokeLinecap="round"
                markerEnd={frame.directed ? `url(#graph-arrow-${e.status})` : undefined}
                style={{ transition: "stroke 200ms, stroke-width 200ms" }}
              />
              {e.weight !== null ? (
                <g>
                  <rect x={mx - 11} y={my - 9} width={22} height={18} rx={4} fill="var(--card)" stroke="var(--border)" />
                  <text x={mx} y={my + 4} textAnchor="middle" className="fill-foreground font-mono text-[11px] font-bold">
                    {e.weight}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {frame.nodes.map((n) => {
          const { x, y } = p(n.id);
          // Badges sit just outside the node, pointing away from the centre.
          const [dx, dy] = [x - CX, y - CY];
          const d = Math.hypot(dx, dy) || 1;
          const bx = x + (dx / d) * (R + 17);
          const by = y + (dy / d) * (R + 13);
          return (
            <g key={n.id}>
              <motion.g
                initial={false}
                animate={{ scale: n.status === "current" ? 1.12 : 1 }}
                transition={{ type: "spring", stiffness: 340, damping: 24 }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={R}
                  fill={NODE_FILL[n.status]}
                  stroke="var(--ink)"
                  strokeWidth={n.status === "current" ? 2.5 : 1.5}
                  style={{ transition: "fill 200ms" }}
                />
                <text x={x} y={y + 5} textAnchor="middle" className="fill-foreground font-mono text-[15px] font-bold">
                  {n.id}
                </text>
              </motion.g>
              {n.badge !== null ? (
                <text x={bx} y={by + 4} textAnchor="middle" className="fill-primary font-mono text-[11px] font-bold">
                  {n.badge}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div className="mt-2 grid gap-2 font-mono text-xs sm:grid-cols-2">
        <Strip label={meta.structureLabel} items={frame.structure} empty="empty" />
        <Strip label={meta.orderLabel} items={frame.order} empty="nothing yet" />
      </div>
    </div>
  );
}

function Strip({ label, items, empty }: { label: string; items: string[]; empty: string }) {
  return (
    <div className="rounded-md border border-border bg-background/60 p-2">
      <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">{label}</p>
      <div className="mt-1 flex min-h-7 flex-wrap items-center gap-1.5">
        {items.length === 0 ? <span className="text-muted-foreground/70">{empty}</span> : null}
        {items.map((item, i) => (
          <span key={`${item}-${i}`} className="rounded border border-foreground/50 bg-card px-1.5 py-0.5 font-bold">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
