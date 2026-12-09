"use client";

import { useRef, useState, type ReactNode } from "react";
import { TransportControls, type TransportPlayer } from "@/components/TransportControls";

export type ProblemParam = { key: string; label: string; min: number; max?: number };

type InputRowProps = {
  /** Prefix for the input ids, so labels stay unique on the page. */
  id: string;
  valuesLabel: string;
  valuesText: string;
  placeholder: string;
  params: ProblemParam[];
  args: (number | string)[];
  /** Text inputs instead of number inputs, e.g. a start node "A". */
  textArgs?: boolean;
  /** Returns an error to show, or null once the new input is running. */
  onApply: (valuesText: string, args: string[]) => string | null;
};

const INPUT =
  "rounded-md border border-border bg-card px-3 py-2 font-mono text-sm outline-none focus:border-primary";

/** Playback bar plus one row of inputs: a list or word, and a few extra values. */
export function ProblemControls({
  player,
  hint,
  ...input
}: InputRowProps & { player: TransportPlayer; hint: ReactNode }) {
  return (
    <>
      <TransportControls player={player} />

      <div className="paper-sheet space-y-4 rounded-xl p-5 max-lg:order-1">
        {/* Remounted on new input, so the boxes always show what's on screen. */}
        <InputRow key={`${input.valuesText}|${input.args.join()}`} {...input} />
        <p className="font-mono text-xs text-muted-foreground">{hint}</p>
      </div>
    </>
  );
}

function InputRow({ id, valuesLabel, valuesText, placeholder, params, args, textArgs, onApply }: InputRowProps) {
  const [error, setError] = useState<string | null>(null);
  const valuesRef = useRef<HTMLInputElement | null>(null);
  const argRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleApply = () => {
    const next = params.map((_, i) => argRefs.current[i]?.value.trim() ?? "");
    setError(onApply(valuesRef.current?.value ?? "", next));
  };

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor={`${id}-values`} className="shrink-0 text-sm font-bold text-muted-foreground">
          {valuesLabel}
        </label>
        <input
          ref={valuesRef}
          id={`${id}-values`}
          type="text"
          defaultValue={valuesText}
          onChange={() => setError(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleApply();
          }}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="off"
          className={`${INPUT} min-w-0 sm:flex-1`}
        />
        {params.map((p, i) => (
          <div key={p.key} className="flex items-center gap-2">
            <label htmlFor={`${id}-${p.key}`} className="shrink-0 text-sm font-bold text-muted-foreground">
              {p.label}
            </label>
            <input
              ref={(el) => {
                argRefs.current[i] = el;
              }}
              id={`${id}-${p.key}`}
              type={textArgs ? "text" : "number"}
              min={textArgs ? undefined : p.min}
              max={textArgs ? undefined : p.max}
              defaultValue={args[i]}
              onChange={() => setError(null)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleApply();
              }}
              className={`${INPUT} ${textArgs ? "w-16 uppercase" : "w-20"}`}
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
    </>
  );
}

/** A colour swatch and label for the visualizer header. */
export function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-muted-foreground">
      <span className="inline-block size-3 rounded-sm" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
