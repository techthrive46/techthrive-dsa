"use client";

import { useRef, useState } from "react";
import { TransportControls, type TransportPlayer } from "@/components/TransportControls";
import {
  parseScript,
  scriptToText,
  type Operation,
  type StructureKey,
} from "@/lib/stacksQueues";

type StackQueueControlsProps = {
  structure: StructureKey;
  player: TransportPlayer;
  script: Operation[];
  onSetScript: (ops: Operation[]) => void;
};

export function StackQueueControls({
  structure,
  player,
  script,
  onSetScript,
}: StackQueueControlsProps) {
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const addWord = structure === "stack" ? "push" : "enqueue";
  const removeWord = structure === "stack" ? "pop" : "dequeue";
  const scriptText = scriptToText(structure, script);

  const handleApply = () => {
    const raw = inputRef.current?.value ?? "";
    const result = parseScript(structure, raw);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    onSetScript(result.ops);
  };

  return (
    <>
      <TransportControls player={player} />

      <div className="paper-sheet space-y-4 rounded-xl p-5 max-lg:order-1">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="ops" className="shrink-0 text-sm font-bold text-muted-foreground">
            Operations
          </label>
          <input
            key={scriptText}
            ref={inputRef}
            id="ops"
            type="text"
            defaultValue={scriptText}
            onChange={() => setError(null)}
            placeholder={`e.g. ${addWord} 5, ${addWord} 3, ${removeWord}`}
            className="flex-1 rounded-md border border-border bg-card px-3 py-2 font-mono text-sm outline-none focus:border-primary"
          />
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
          Comma-separated: &quot;{addWord} N&quot; or &quot;{removeWord}&quot;. 1–12
          operations, values 1–99.
        </p>
      </div>
    </>
  );
}
