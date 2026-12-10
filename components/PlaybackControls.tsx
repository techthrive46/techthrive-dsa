"use client";

import { useRef, useState, type ReactNode } from "react";
import { TransportControls, type TransportPlayer } from "@/components/TransportControls";
import { ARRAY_LIMITS, ARRAY_PRESETS, parseIntList, presetArray } from "@/lib/inputs";

type PlaybackControlsProps = {
  player: TransportPlayer;
  onSetArray: (array: number[]) => void;
  defaultArrayText?: string;
  /** Extra controls (e.g. a search target) shown under the custom array row. */
  children?: ReactNode;
  hint?: string;
  /** Show one-tap Random / Sorted / Reversed / … buttons. Off for searches, which need sorted input. */
  presets?: boolean;
};

const { minSize: MIN_SIZE, maxSize: MAX_SIZE, minValue: MIN_VALUE, maxValue: MAX_VALUE } =
  ARRAY_LIMITS;

export function PlaybackControls({
  player,
  onSetArray,
  defaultArrayText = "8, 3, 11, 6, 1, 9, 4, 7",
  children,
  hint,
  presets = false,
}: PlaybackControlsProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Tied to the array it was raised on, so loading another array clears it.
  const [error, setError] = useState<{ arrayText: string; message: string } | null>(null);

  const handleApplyCustom = () => {
    const result = parseIntList(inputRef.current?.value ?? "", ARRAY_LIMITS);
    if (!result.ok) {
      setError({ arrayText: defaultArrayText, message: result.error });
      return;
    }
    setError(null);
    onSetArray(result.values);
  };

  return (
    <>
      <TransportControls player={player} />

      <div className="paper-sheet space-y-4 rounded-xl p-5 max-lg:order-1">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="custom-array" className="shrink-0 text-sm font-bold text-muted-foreground">
            Custom array
          </label>
          <input
            // Remount when the array changes (Randomize, AI tutor) so the box shows the new one.
            key={defaultArrayText}
            ref={inputRef}
            id="custom-array"
            type="text"
            defaultValue={defaultArrayText}
            onChange={() => setError(null)}
            placeholder="e.g. 8, 3, 11, 6, 1"
            className="flex-1 rounded-md border border-border bg-card px-3 py-2 font-mono text-sm outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={handleApplyCustom}
            className="inline-flex items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-bold transition-colors hover:bg-accent"
          >
            Apply
          </button>
        </div>
        {error?.arrayText === defaultArrayText ? (
          <p className="text-sm font-bold text-destructive">{error.message}</p>
        ) : null}

        {presets ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Try an input">
            <span className="text-sm font-bold text-muted-foreground">Try</span>
            {ARRAY_PRESETS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setError(null);
                  onSetArray(presetArray(key));
                }}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-bold transition-colors hover:bg-accent"
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        {children}

        <p className="font-mono text-xs text-muted-foreground">
          {hint ??
            `${MIN_SIZE}–${MAX_SIZE} integers between ${MIN_VALUE} and ${MAX_VALUE}.`}
        </p>
      </div>
    </>
  );
}
