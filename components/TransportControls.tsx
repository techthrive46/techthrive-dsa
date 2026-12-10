"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Brain, Check, Gauge, Minus, Pause, Plus, Play, RotateCcw, Shuffle, SkipBack, SkipForward, X } from "lucide-react";
import type { Question } from "@/lib/predict";
import {
  MAX_SPEED,
  MIN_SPEED,
  SPEED_PRESETS,
  SPEED_STEP,
  formatPreset,
  formatSpeed,
  snapSpeed,
} from "@/lib/speed";

type Quiz = {
  enabled: boolean;
  toggle: () => void;
  question: Question | null;
  answer: (choice: string | null) => void;
  feedback: { correct: boolean; explain: string } | null;
  right: number;
  answered: number;
};

/** The playback half of every `use…Player` hook. */
export type TransportPlayer = {
  isPlaying: boolean;
  isAtEnd: boolean;
  currentIndex: number;
  totalFrames: number;
  speed: number;
  play: () => void;
  pause: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  goTo: (index: number) => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  randomize: () => void;
  quiz: Quiz;
};

const BUTTON =
  "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2.5 text-sm font-bold transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 sm:px-4";

/** Button text: icon-only on phones, still read out by screen readers. */
const LABEL = "max-sm:sr-only";

/**
 * Play, step, scrub and speed. Below `lg` it sticks to the bottom of the screen, so it must be
 * rendered as a direct child of the visualizer's column rather than inside a card.
 */
export function TransportControls({ player }: { player: TransportPlayer }) {
  const { isPlaying, isAtEnd, currentIndex, totalFrames, quiz } = player;
  usePlaybackShortcuts(player);

  return (
    <div
      role="group"
      aria-label="Playback"
      className="paper-sheet space-y-3 rounded-xl p-3 max-lg:sticky max-lg:bottom-2 max-lg:z-40 sm:p-5"
    >
      {quiz.enabled ? <QuizPanel quiz={quiz} isAtEnd={isAtEnd} /> : null}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={isPlaying ? player.pause : player.play}
          aria-keyshortcuts="Space"
          className="ink-lift inline-flex items-center gap-2 rounded-md border border-foreground/80 bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-[4px_4px_0_0_var(--ink)] sm:px-5"
        >
          {isPlaying ? (
            <>
              <Pause className="size-4" /> Pause
            </>
          ) : (
            <>
              <Play className="size-4" /> {isAtEnd ? "Replay" : "Play"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={player.stepBackward}
          disabled={currentIndex === 0}
          aria-keyshortcuts="ArrowLeft"
          className={BUTTON}
        >
          <SkipBack className="size-4" /> <span className={LABEL}>Back</span>
        </button>

        <button
          type="button"
          onClick={player.stepForward}
          disabled={isAtEnd || quiz.question !== null}
          aria-keyshortcuts="ArrowRight"
          className={BUTTON}
        >
          <SkipForward className="size-4" /> <span className={LABEL}>Forward</span>
        </button>

        <button type="button" onClick={player.reset} className={BUTTON}>
          <RotateCcw className="size-4" /> <span className={LABEL}>Reset</span>
        </button>

        <button type="button" onClick={player.randomize} className={BUTTON}>
          <Shuffle className="size-4" /> <span className={LABEL}>Randomize</span>
        </button>

        <SpeedControl speed={player.speed} onChange={player.setSpeed} />
      </div>

      <div className="flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={Math.max(0, totalFrames - 1)}
          value={currentIndex}
          disabled={totalFrames <= 1}
          onChange={(e) => player.goTo(Number(e.target.value))}
          aria-label="Step"
          aria-valuetext={`Step ${currentIndex + 1} of ${totalFrames}`}
          className="block w-full min-w-0 cursor-pointer accent-primary"
        />
        <button
          type="button"
          aria-pressed={quiz.enabled}
          onClick={quiz.toggle}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-bold transition-colors ${
            quiz.enabled
              ? "border-foreground/80 bg-primary text-primary-foreground"
              : "border-border bg-card hover:bg-accent"
          }`}
        >
          <Brain className="size-4" /> Predict
        </button>
      </div>

      <p className="font-mono text-[11px] text-muted-foreground max-lg:hidden" aria-hidden>
        Space play / pause · ← → step
      </p>
    </div>
  );
}

/**
 * Space plays and pauses, the left and right arrows step. Keys are left alone while typing in a
 * field, on the step slider (which uses the arrows itself), with a modifier held, and for Space
 * on a focused button or link, which Space already presses.
 */
function usePlaybackShortcuts(player: TransportPlayer) {
  const playerRef = useRef(player);
  useEffect(() => {
    playerRef.current = player;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='dialog']")) {
        return;
      }
      const p = playerRef.current;
      if (e.key === " ") {
        if (target?.closest("button, a, summary")) return;
        e.preventDefault();
        if (p.isPlaying) p.pause();
        else p.play();
      } else if (e.key === "ArrowRight") {
        if (p.isAtEnd || p.quiz.question !== null) return;
        e.preventDefault();
        p.stepForward();
      } else if (e.key === "ArrowLeft") {
        if (p.currentIndex === 0) return;
        e.preventDefault();
        p.stepBackward();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
}

/** Predict mode: the question for this step, or how the last one went. */
function QuizPanel({ quiz, isAtEnd }: { quiz: Quiz; isAtEnd: boolean }) {
  const { question, feedback, right, answered } = quiz;
  const message = question
    ? question.prompt
    : isAtEnd && answered > 0
      ? `You predicted ${right} of ${answered}.`
      : null;

  return (
    <div data-quiz className="space-y-2 border-b border-dashed border-border pb-3">
      <div className="flex items-start justify-between gap-3 text-sm">
        <div role="status" className="min-w-0">
          {feedback ? (
            <p>
              {feedback.correct ? (
                <Check aria-hidden className="mr-1 inline size-4 text-bar-sorted" />
              ) : (
                <X aria-hidden className="mr-1 inline size-4 text-bar-swap" />
              )}
              <span className="font-bold">{feedback.correct ? "Correct." : "Not quite."}</span>{" "}
              {feedback.explain}
            </p>
          ) : null}
          {message ? <p className="font-bold">{message}</p> : null}
          {!feedback && !message ? (
            <p className="text-muted-foreground">Press Play. It stops to ask what happens next.</p>
          ) : null}
        </div>
        <p className="shrink-0 font-mono text-xs font-bold text-muted-foreground">
          <span className="sr-only">Score </span>
          {right}/{answered}
        </p>
      </div>
      {question ? (
        <div className="flex flex-wrap gap-2">
          {question.options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => quiz.answer(option)}
              className="rounded-md border border-foreground/60 bg-background px-3 py-2 text-sm font-bold transition-colors hover:bg-accent"
            >
              {option}
            </button>
          ))}
          <button
            type="button"
            onClick={() => quiz.answer(null)}
            className="px-2 py-2 text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            Skip
          </button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Video-player style speed picker: a "1.00x" button that opens a panel with a big readout,
 * -/+ buttons, a fine slider and one-tap presets. Opens upward, since the bar sticks to the
 * bottom of the screen on phones.
 */
export function SpeedControl({ speed, onChange }: { speed: number; onChange: (speed: number) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const sliderId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const nudge = (delta: number) => onChange(snapSpeed(speed + delta));
  const ROUND =
    "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div ref={rootRef} className="relative ml-auto">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Playback speed, ${formatSpeed(speed)}`}
        onClick={() => setOpen((o) => !o)}
        className={`${BUTTON} font-mono ${open ? "bg-accent" : ""}`}
      >
        <Gauge className="size-4" aria-hidden /> {formatSpeed(speed)}
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Playback speed"
          className="absolute right-0 bottom-full z-50 mb-2 w-[min(20rem,calc(100vw-2rem))] space-y-4 rounded-xl border border-foreground/80 bg-card p-4 shadow-[4px_4px_0_0_var(--ink)]"
        >
          <p className="text-center font-mono text-2xl font-bold" aria-live="polite">
            {formatSpeed(speed)}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => nudge(-SPEED_STEP)}
              disabled={speed <= MIN_SPEED}
              aria-label="Slower"
              className={ROUND}
            >
              <Minus className="size-4" />
            </button>
            <label htmlFor={sliderId} className="sr-only">
              Speed
            </label>
            <input
              id={sliderId}
              type="range"
              min={MIN_SPEED}
              max={MAX_SPEED}
              step={SPEED_STEP}
              value={speed}
              onChange={(e) => onChange(snapSpeed(Number(e.target.value)))}
              aria-valuetext={formatSpeed(speed)}
              className="w-full min-w-0 cursor-pointer accent-primary"
            />
            <button
              type="button"
              onClick={() => nudge(SPEED_STEP)}
              disabled={speed >= MAX_SPEED}
              aria-label="Faster"
              className={ROUND}
            >
              <Plus className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-6 gap-1.5">
            {SPEED_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={speed === preset}
                onClick={() => onChange(preset)}
                className={`rounded-full border py-1.5 font-mono text-xs font-bold transition-colors ${
                  speed === preset
                    ? "border-foreground/80 bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-accent"
                }`}
              >
                {formatPreset(preset)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
