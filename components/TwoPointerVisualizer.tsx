"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useUrlSync } from "@/hooks/useUrlSync";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { ReportStepButton } from "@/components/FeedbackLink";
import {
  TP_LETTER_LIMITS,
  TP_NUMBER_LIMITS,
  TP_PROBLEMS,
  checkTpArgs,
  formatTpValues,
  parseTpValues,
  tpParams,
  type TpKey,
} from "@/lib/twoPointers";
import { useTwoPointerPlayer } from "@/hooks/useTwoPointerPlayer";
import { TwoPointerCanvas } from "@/components/TwoPointerCanvas";
import { FrameCaption } from "@/components/StepNarration";
import { PseudocodePanel } from "@/components/PseudocodePanel";
import { Legend, ProblemControls } from "@/components/ProblemControls";
import { AlgorithmInfoCard } from "@/components/AlgorithmInfoCard";
import { TutorPanel } from "@/components/tutor/TutorPanel";
import { twoPointerInput } from "@/lib/tutor/agent";
import { TWO_POINTERS_CODE } from "@/lib/code/twoPointers";

const CANVAS_NOTE: Record<TpKey, string> = {
  "pair-sum": "squeeze in from both ends",
  "remove-duplicates": "slow writes, fast reads",
  "max-sum-window": "add one in, drop one out",
  "min-window": "grow right, shrink left",
  "longest-unique": "no letter twice",
};

export function TwoPointerVisualizer({ problem }: { problem: TpKey }) {
  // The prerendered HTML shows the default run; a shared link's input
  // (?values=…&args=…) is read on the client, inside this boundary.
  return (
    <Suspense fallback={<Inner key={problem} problem={problem} />}>
      <FromUrl key={problem} problem={problem} />
    </Suspense>
  );
}

function FromUrl({ problem }: { problem: TpKey }) {
  const searchParams = useSearchParams();
  return (
    <Inner
      problem={problem}
      initialValues={searchParams.get("values")}
      initialArgs={searchParams.get("args")?.split(",").map(Number)}
    />
  );
}

function Inner({
  problem,
  initialValues,
  initialArgs,
}: {
  problem: TpKey;
  initialValues?: string | null;
  initialArgs?: number[];
}) {
  const meta = TP_PROBLEMS[problem];
  const player = useTwoPointerPlayer({ problem, initialValues, initialArgs });
  useUrlSync({ values: formatTpValues(problem, player.items, true), args: player.args.join(",") });
  const frame = player.currentFrame;
  const params = tpParams(problem, player.items.length);
  const letters = meta.kind === "letters";
  const shown = letters ? `s = "${player.items.join("")}"` : `array = [${player.items.join(", ")}]`;
  const argsText = params.map((p, i) => `, ${p.label} = ${player.args[i]}`).join("");

  const limits = letters
    ? `${TP_LETTER_LIMITS.minSize}–${TP_LETTER_LIMITS.maxSize} lowercase letters.`
    : `${TP_NUMBER_LIMITS.minSize}–${TP_NUMBER_LIMITS.maxSize} integers, ${TP_NUMBER_LIMITS.minValue}–${TP_NUMBER_LIMITS.maxValue} each.`;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/two-pointers"
            className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            ← All two pointer and window problems
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="heading-slab text-3xl sm:text-4xl">{meta.name}</h1>
            <ShareLinkButton />
            <ReportStepButton step={player.currentIndex} totalSteps={player.totalFrames} caption={frame.caption} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
          <Legend color="var(--bar-compare)" label="Current" />
          {problem === "pair-sum" ? null : <Legend color="var(--primary)" label="Window" />}
          {problem === "remove-duplicates" || problem === "longest-unique" ? (
            <Legend color="var(--bar-swap)" label="Repeat" />
          ) : null}
          <Legend color="var(--bar-sorted)" label={problem === "remove-duplicates" ? "Kept" : "Answer"} />
        </div>
      </header>

      {/* Below `lg` these join the page column, where the code moves under the controls. */}
      <div className="contents gap-6 lg:grid lg:grid-cols-[1.5fr_1fr]">
        <TwoPointerCanvas frame={frame} note={CANVAS_NOTE[problem]} />
        <PseudocodePanel
          pseudocode={meta.pseudocode}
          line={player.quiz.question ? -1 : frame.line}
          code={TWO_POINTERS_CODE[problem]}
        />
      </div>

      <FrameCaption
        caption={frame.caption}
        note={player.quiz.question ? "" : frame.note}
        frameIndex={player.currentIndex}
        totalFrames={player.totalFrames}
      />

      <ProblemControls
        id="tp"
        player={player}
        valuesLabel={letters ? "Word" : "Array"}
        valuesText={formatTpValues(problem, player.items)}
        placeholder={letters ? "e.g. abcabcbb" : "e.g. 2, 3, 5, 7"}
        params={params}
        args={player.args}
        hint={`${limits} ${meta.hint}`}
        onApply={(text, rawArgs) => {
          const parsed = parseTpValues(problem, text);
          if (!parsed.ok) return parsed.error;
          const args = rawArgs.map((a) => (a === "" ? NaN : Number(a)));
          const problemText = checkTpArgs(problem, parsed.items.length, args);
          if (problemText) return problemText;
          player.apply(parsed.items, args);
          return null;
        }}
      />

      <TutorPanel
        context={{
          topic: "Two Pointers & Sliding Window",
          algorithmName: meta.name,
          input: `${shown}${argsText}`,
          pseudocode: meta.pseudocode,
          code: TWO_POINTERS_CODE[problem],
          stepIndex: player.currentIndex,
          totalSteps: player.totalFrames,
          frame,
          previousCaption: player.frames[player.currentIndex - 1]?.caption,
          pendingQuestion: player.quiz.question?.prompt,
        }}
        agent={{
          frames: player.frames,
          goTo: player.goTo,
          play: player.play,
          pause: player.pause,
          setSpeed: player.setSpeed,
          input: twoPointerInput(problem, player.apply, () => player.args),
        }}
      />

      <AlgorithmInfoCard
        name={meta.name}
        blurb={meta.blurb}
        time={meta.time}
        space={meta.space}
        stats={[
          { label: "Array reads", value: frame.steps },
          { label: "Result", value: frame.result ?? "-" },
        ]}
      />
    </div>
  );
}
