"use client";

import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { TpCellStatus, TpFrame, TpRange } from "@/lib/twoPointers";

const CELL_MIN_WIDTH = 44;

const TONE: Record<TpCellStatus, string> = {
  idle: "border-border bg-background/70 text-foreground",
  window: "border-primary/60 bg-primary/10 text-foreground",
  active: "border-bar-compare bg-bar-compare/30 text-foreground",
  found: "border-bar-sorted bg-bar-sorted/25 text-foreground",
  kept: "border-bar-sorted/70 bg-bar-sorted/15 text-foreground",
  dup: "border-bar-swap bg-bar-swap/20 text-foreground",
  dim: "border-border/60 bg-background/40 text-muted-foreground/50",
};

const spring = { type: "spring", stiffness: 320, damping: 30 } as const;

/** One row of cells, a pointer above and one below, and the window drawn around a range. */
export function TwoPointerCanvas({ frame, note }: { frame: TpFrame; note: string }) {
  const n = frame.cells.length;
  const columns = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  const [above, below] = frame.pointers;
  const showBest =
    frame.best !== null &&
    (frame.window === null || frame.best.lo !== frame.window.lo || frame.best.hi !== frame.window.hi);

  const box = (r: TpRange) => ({
    left: `${(r.lo / n) * 100}%`,
    width: `${((r.hi - r.lo + 1) / n) * 100}%`,
  });
  const at = (index: number) => ({ left: `${((index + 0.5) / n) * 100}%` });

  return (
    <div className="paper-sheet min-w-0 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">array</p>
        <p className="script-note text-base text-primary sm:text-lg">{note}</p>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <div className="relative" style={{ minWidth: n * CELL_MIN_WIDTH }}>
          <div className="relative h-8">
            {above ? (
              <motion.div
                key={above.label}
                className="absolute top-0 flex flex-col items-center"
                style={{ x: "-50%" }}
                initial={false}
                animate={at(above.index)}
                transition={spring}
              >
                <span className="font-mono text-[11px] font-bold text-primary">{above.label}</span>
                <ChevronDown className="size-4" />
              </motion.div>
            ) : null}
          </div>

          <div className="relative">
            {showBest ? (
              <motion.div
                className="pointer-events-none absolute -top-1 rounded-lg border-2 border-bar-sorted/70"
                style={{ height: "calc(100% + 0.5rem)" }}
                initial={false}
                animate={box(frame.best!)}
                transition={spring}
              />
            ) : null}
            {frame.window ? (
              <motion.div
                className="pointer-events-none absolute -top-1.5 rounded-lg border-2 border-dashed border-primary/55 bg-primary/5"
                style={{ height: "calc(100% + 0.75rem)" }}
                initial={false}
                animate={box(frame.window)}
                transition={spring}
              />
            ) : null}

            <div className="grid" style={columns}>
              {frame.cells.map((cell) => (
                <div key={cell.id} className="px-1">
                  <motion.div
                    className={`flex h-12 items-center justify-center rounded-md border font-mono text-sm font-bold tabular-nums transition-colors duration-200 sm:h-14 sm:text-base ${TONE[cell.status]}`}
                    animate={{ scale: cell.status === "active" || cell.status === "found" ? 1.06 : 1 }}
                    transition={{ type: "spring", stiffness: 340, damping: 24 }}
                  >
                    {cell.label}
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 grid" style={columns}>
            {frame.cells.map((cell, i) => (
              <span key={cell.id} className="text-center font-mono text-[11px] text-muted-foreground">
                {i}
              </span>
            ))}
          </div>

          <div className="relative h-8">
            {below ? (
              <motion.div
                key={below.label}
                className="absolute top-0 flex flex-col items-center"
                style={{ x: "-50%" }}
                initial={false}
                animate={at(below.index)}
                transition={spring}
              >
                <ChevronUp className="size-4" />
                <span className="font-mono text-[11px] font-bold text-primary">{below.label}</span>
              </motion.div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-1 flex min-h-7 flex-wrap gap-2 font-mono text-xs">
        {frame.vars.map((v) => (
          <span key={v.label} className="rounded-md border border-border bg-background/60 px-2 py-1">
            {v.label} = {v.value}
          </span>
        ))}
      </div>
    </div>
  );
}
