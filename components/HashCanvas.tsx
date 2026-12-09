"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { BucketMark, EntryStatus, HashEntry, HashFrame, HashMeta, InputStatus } from "@/lib/hashing";

const INPUT_TONE: Record<InputStatus, string> = {
  idle: "border-border bg-background/70 text-foreground",
  active: "border-bar-compare bg-bar-compare/30 text-foreground",
  done: "border-border/60 bg-background/40 text-muted-foreground/60",
  found: "border-bar-sorted bg-bar-sorted/25 text-foreground",
};

const ENTRY_TONE: Record<EntryStatus, string> = {
  idle: "border-foreground/60 bg-card",
  new: "border-bar-pivot bg-bar-pivot/20",
  hit: "border-bar-sorted bg-bar-sorted/25",
  collision: "border-bar-swap bg-bar-swap/20",
};

const MARK_TONE: Record<BucketMark, string> = {
  idle: "border-border bg-background/70 text-muted-foreground",
  target: "border-bar-compare bg-bar-compare/30 text-foreground",
  probe: "border-bar-compare bg-bar-compare/20 text-foreground",
  taken: "border-bar-swap bg-bar-swap/15 text-foreground",
};

const pop = {
  initial: { opacity: 0, scale: 0.7 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.7 },
  transition: { type: "spring", stiffness: 340, damping: 26 },
} as const;

export function HashCanvas({ frame, meta }: { frame: HashFrame; meta: HashMeta }) {
  const n = frame.input.length;
  const columns = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  const inputLabel = meta.view === "map" ? "array" : "keys to insert";

  return (
    <div className="paper-sheet min-w-0 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">{inputLabel}</p>
        {frame.hash ? (
          <span className="rounded-md border border-primary/50 bg-primary/10 px-2.5 py-1 font-mono text-sm font-bold">
            hash: {frame.hash}
          </span>
        ) : (
          <p className="script-note text-base text-primary sm:text-lg">
            {meta.view === "map" ? "look it up in O(1)" : "key % m picks the spot"}
          </p>
        )}
      </div>

      <div className="mt-3 overflow-x-auto pb-1">
        <div style={{ minWidth: n * 40 }}>
          <div className="relative h-6">
            {frame.current !== null ? (
              <motion.div
                className="absolute top-0"
                style={{ x: "-50%" }}
                initial={false}
                animate={{ left: `${((frame.current + 0.5) / n) * 100}%` }}
                transition={{ type: "spring", stiffness: 340, damping: 28 }}
              >
                <ChevronDown className="size-4" />
              </motion.div>
            ) : null}
          </div>
          <div className="grid" style={columns}>
            {frame.input.map((c) => (
              <div key={c.id} className="px-0.5">
                <div
                  className={`flex h-10 items-center justify-center rounded-md border font-mono text-sm font-bold tabular-nums transition-colors duration-200 ${INPUT_TONE[c.status]}`}
                >
                  {c.value}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-1 grid" style={columns}>
            {frame.input.map((c, i) => (
              <span key={c.id} className="text-center font-mono text-[10px] text-muted-foreground">
                {i}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-dashed border-border pt-4">
        {meta.view === "chain" ? <Chains frame={frame} /> : null}
        {meta.view === "slots" ? <Slots frame={frame} /> : null}
        {meta.view === "map" ? <MapView entries={frame.map} label={meta.mapLabel} /> : null}
      </div>

      <div className="mt-3 flex min-h-7 flex-wrap gap-2 font-mono text-xs">
        {frame.vars.map((v) => (
          <span key={v.label} className="rounded-md border border-border bg-background/60 px-2 py-1">
            {v.label} = {v.value}
          </span>
        ))}
      </div>
    </div>
  );
}

function Chains({ frame }: { frame: HashFrame }) {
  if (frame.table.length === 0) return <Empty text="no table yet" />;
  return (
    <div className="space-y-1.5 overflow-x-auto pb-1">
      <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">buckets</p>
      {frame.table.map((b) => (
        <div key={b.index} className="flex items-center gap-1.5">
          <span
            className={`grid h-8 w-9 shrink-0 place-items-center rounded-md border font-mono text-xs font-bold transition-colors duration-200 ${MARK_TONE[b.mark]}`}
          >
            {b.index}
          </span>
          <AnimatePresence initial={false}>
            {b.entries.map((e) => (
              <motion.span key={e.id} className="flex items-center gap-1.5" {...pop}>
                <span aria-hidden className="text-muted-foreground">
                  →
                </span>
                <EntryBox entry={e} />
              </motion.span>
            ))}
          </AnimatePresence>
          <span className="pl-1 font-mono text-[11px] text-muted-foreground/70">
            {b.entries.length === 0 ? "empty" : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

function Slots({ frame }: { frame: HashFrame }) {
  if (frame.table.length === 0) return <Empty text="no table yet" />;
  const m = frame.table.length;
  return (
    <div className="overflow-x-auto pb-1">
      <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">slots</p>
      <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${m}, minmax(2.4rem, 1fr))` }}>
        {frame.table.map((b) => {
          const e = b.entries[0];
          return (
            <div key={b.index} className="text-center">
              <div
                className={`flex h-11 items-center justify-center rounded-md border font-mono text-sm font-bold transition-colors duration-200 ${
                  b.mark === "idle" ? (e ? ENTRY_TONE[e.status] : "border-dashed border-border bg-background/50") : MARK_TONE[b.mark]
                }`}
              >
                <AnimatePresence initial={false}>
                  {e ? (
                    <motion.span key={e.id} {...pop}>
                      {e.key}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </div>
              <span className="mt-1 block font-mono text-[11px] text-muted-foreground">{b.index}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MapView({ entries, label }: { entries: HashEntry[]; label: string }) {
  return (
    <div>
      <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">hash map: {label}</p>
      {entries.length === 0 ? (
        <Empty text="empty map" />
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          <AnimatePresence initial={false}>
            {entries.map((e) => (
              <motion.div
                key={e.id}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-sm font-bold transition-colors duration-200 ${ENTRY_TONE[e.status]}`}
                {...pop}
              >
                <span>{e.key}</span>
                <span className="text-muted-foreground">→</span>
                <span className="text-primary">{e.value}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function EntryBox({ entry }: { entry: HashEntry }) {
  return (
    <span
      className={`grid h-8 min-w-9 place-items-center rounded-md border px-1.5 font-mono text-sm font-bold transition-colors duration-200 ${ENTRY_TONE[entry.status]}`}
    >
      {entry.key}
    </span>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-4 text-center font-mono text-xs text-muted-foreground">{text}</p>;
}
