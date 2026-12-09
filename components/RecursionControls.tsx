"use client";

import { useRef, useState } from "react";
import { TransportControls, type TransportPlayer } from "@/components/TransportControls";

type RecursionControlsProps = {
  player: TransportPlayer;
  paramLabels: string[];
  params: number[];
  minParams: number[];
  maxParams: number[];
  onSetParams: (params: number[]) => void;
  hint?: string;
};

export function RecursionControls({
  player,
  paramLabels,
  params,
  minParams,
  maxParams,
  onSetParams,
  hint,
}: RecursionControlsProps) {
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleApply = () => {
    const next: number[] = [];
    for (let i = 0; i < paramLabels.length; i++) {
      const raw = inputRefs.current[i]?.value ?? "";
      const n = Number(raw);
      if (!Number.isInteger(n) || n < minParams[i]! || n > maxParams[i]!) {
        setError(
          `${paramLabels[i]} must be an integer from ${minParams[i]} to ${maxParams[i]}.`,
        );
        return;
      }
      next.push(n);
    }
    setError(null);
    onSetParams(next);
  };

  return (
    <>
      <TransportControls player={player} />

      <div className="paper-sheet space-y-4 rounded-xl p-5 max-lg:order-1">
        <div className="flex flex-wrap items-center gap-3">
          {paramLabels.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <label
                htmlFor={`param-${label}`}
                className="shrink-0 font-mono text-sm font-bold text-muted-foreground"
              >
                {label} =
              </label>
              <input
                key={`${label}-${params[i]}`}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                id={`param-${label}`}
                type="number"
                min={minParams[i]}
                max={maxParams[i]}
                defaultValue={params[i]}
                onChange={() => setError(null)}
                className="w-20 rounded-md border border-border bg-card px-3 py-2 font-mono text-sm outline-none focus:border-primary"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-bold transition-colors hover:bg-accent"
          >
            Apply
          </button>
        </div>
        {error ? <p className="text-sm font-bold text-destructive">{error}</p> : null}

        {hint ? <p className="font-mono text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </>
  );
}
