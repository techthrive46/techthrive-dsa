"use client";

import { useRef, useState } from "react";
import { TransportControls, type TransportPlayer } from "@/components/TransportControls";
import { TREE_LIMITS, parseIntList } from "@/lib/inputs";

type TreeControlsProps = {
  player: TransportPlayer;
  values: number[];
  needsTarget: boolean;
  target: number | null;
  onApply: (values: number[], target: number | null) => void;
};

const { minSize: MIN_SIZE, maxSize: MAX_SIZE, minValue: MIN_VALUE, maxValue: MAX_VALUE } =
  TREE_LIMITS;

export function TreeControls({
  player,
  values,
  needsTarget,
  target,
  onApply,
}: TreeControlsProps) {
  const [error, setError] = useState<string | null>(null);
  const valuesRef = useRef<HTMLInputElement | null>(null);
  const targetRef = useRef<HTMLInputElement | null>(null);
  const valuesText = values.join(", ");

  const handleApply = () => {
    const raw = valuesRef.current?.value ?? "";
    const result = parseIntList(raw, TREE_LIMITS);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    let nextTarget: number | null = null;
    if (needsTarget) {
      const t = Number(targetRef.current?.value ?? "");
      if (!Number.isInteger(t) || t < MIN_VALUE || t > MAX_VALUE) {
        setError(`Target must be an integer from ${MIN_VALUE} to ${MAX_VALUE}.`);
        return;
      }
      nextTarget = t;
    }

    setError(null);
    onApply(result.values, nextTarget);
  };

  return (
    <>
      <TransportControls player={player} />

      <div className="paper-sheet space-y-4 rounded-xl p-5 max-lg:order-1">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label htmlFor="tree-values" className="shrink-0 text-sm font-bold text-muted-foreground">
            Tree values
          </label>
          <input
            key={valuesText}
            ref={valuesRef}
            id="tree-values"
            type="text"
            defaultValue={valuesText}
            onChange={() => setError(null)}
            placeholder="e.g. 50, 30, 70, 20, 40"
            className="flex-1 rounded-md border border-border bg-card px-3 py-2 font-mono text-sm outline-none focus:border-primary"
          />
          {needsTarget ? (
            <>
              <label htmlFor="tree-target" className="shrink-0 text-sm font-bold text-muted-foreground">
                Target
              </label>
              <input
                key={`target-${target}`}
                ref={targetRef}
                id="tree-target"
                type="number"
                min={MIN_VALUE}
                max={MAX_VALUE}
                defaultValue={target ?? undefined}
                onChange={() => setError(null)}
                className="w-24 rounded-md border border-border bg-card px-3 py-2 font-mono text-sm outline-none focus:border-primary"
              />
            </>
          ) : null}
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-bold transition-colors hover:bg-accent"
          >
            Apply
          </button>
        </div>
        {error ? <p className="text-sm font-bold text-destructive">{error}</p> : null}

        <p className="font-mono text-xs text-muted-foreground">
          {MIN_SIZE}–{MAX_SIZE} unique integers, {MIN_VALUE}–{MAX_VALUE} each, inserted in
          order to build the starting tree.
        </p>
      </div>
    </>
  );
}
