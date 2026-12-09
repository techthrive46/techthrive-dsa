"use client";

import { useRef, useState } from "react";
import { TransportControls, type TransportPlayer } from "@/components/TransportControls";
import { LIST_LIMITS, parseIntList } from "@/lib/inputs";
import { LIST_OPS, checkListArgs, listParams, type ListOpKey } from "@/lib/linkedLists";

type InputRowProps = {
  opKey: ListOpKey;
  values: number[];
  args: number[];
  onApply: (values: number[], args: number[]) => void;
};

const INPUT =
  "rounded-md border border-border bg-card px-3 py-2 font-mono text-sm outline-none focus:border-primary";

export function LinkedListControls({
  player,
  ...input
}: InputRowProps & { player: TransportPlayer }) {
  return (
    <>
      <TransportControls player={player} />

      <div className="paper-sheet space-y-4 rounded-xl p-5 max-lg:order-1">
        {/* Remounted on new input, so the boxes always show the list on screen. */}
        <InputRow key={`${input.values.join()}|${input.args.join()}`} {...input} />
        <p className="font-mono text-xs text-muted-foreground">
          {LIST_LIMITS.minSize}–{LIST_LIMITS.maxSize} integers, {LIST_LIMITS.minValue}–
          {LIST_LIMITS.maxValue} each. {LIST_OPS[input.opKey].hint}
        </p>
      </div>
    </>
  );
}

function InputRow({ opKey, values, args, onApply }: InputRowProps) {
  const [error, setError] = useState<string | null>(null);
  const valuesRef = useRef<HTMLInputElement | null>(null);
  const argRefs = useRef<(HTMLInputElement | null)[]>([]);
  const params = listParams(opKey, values.length);

  const handleApply = () => {
    const list = parseIntList(valuesRef.current?.value ?? "", LIST_LIMITS);
    if (!list.ok) {
      setError(list.error);
      return;
    }
    const nextArgs = params.map((_, i) => {
      const raw = argRefs.current[i]?.value.trim();
      return raw ? Number(raw) : NaN;
    });
    const problem = checkListArgs(opKey, list.values.length, nextArgs);
    setError(problem);
    if (!problem) onApply(list.values, nextArgs);
  };

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="list-values" className="shrink-0 text-sm font-bold text-muted-foreground">
          List
        </label>
        <input
          ref={valuesRef}
          id="list-values"
          type="text"
          defaultValue={values.join(", ")}
          onChange={() => setError(null)}
          placeholder="e.g. 12, 25, 40, 58"
          className={`${INPUT} min-w-0 sm:flex-1`}
        />
        {params.map((p, i) => (
          <div key={p.key} className="flex items-center gap-2">
            <label
              htmlFor={`list-${p.key}`}
              className="shrink-0 text-sm font-bold text-muted-foreground"
            >
              {p.label}
            </label>
            <input
              ref={(el) => {
                argRefs.current[i] = el;
              }}
              id={`list-${p.key}`}
              type="number"
              min={p.min}
              defaultValue={args[i]}
              onChange={() => setError(null)}
              className={`${INPUT} w-20`}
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
