"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useUrlSync } from "@/hooks/useUrlSync";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { ReportStepButton } from "@/components/FeedbackLink";
import { HASH_OPS, checkHashArgs, hashParams, parseHashValues, type HashKey } from "@/lib/hashing";
import { useHashPlayer } from "@/hooks/useHashPlayer";
import { HashCanvas } from "@/components/HashCanvas";
import { FrameCaption } from "@/components/StepNarration";
import { PseudocodePanel } from "@/components/PseudocodePanel";
import { Legend, ProblemControls } from "@/components/ProblemControls";
import { AlgorithmInfoCard } from "@/components/AlgorithmInfoCard";
import { TutorPanel } from "@/components/tutor/TutorPanel";
import { hashingInput } from "@/lib/tutor/agent";
import { HASHING_CODE } from "@/lib/code/hashing";

export function HashVisualizer({ op }: { op: HashKey }) {
  // The prerendered HTML shows the default run; a shared link's input
  // (?values=…&args=…) is read on the client, inside this boundary.
  return (
    <Suspense fallback={<Inner key={op} op={op} />}>
      <FromUrl key={op} op={op} />
    </Suspense>
  );
}

function FromUrl({ op }: { op: HashKey }) {
  const searchParams = useSearchParams();
  return (
    <Inner
      op={op}
      initialValues={searchParams.get("values")}
      initialArgs={searchParams.get("args")?.split(",").map(Number)}
    />
  );
}

function Inner({ op, initialValues, initialArgs }: { op: HashKey; initialValues?: string | null; initialArgs?: number[] }) {
  const meta = HASH_OPS[op];
  const player = useHashPlayer({ op, initialValues, initialArgs });
  useUrlSync({ values: player.values.join(","), args: player.args.join(",") });
  const frame = player.currentFrame;
  const params = hashParams(op, player.values.length);
  const argsText = params.map((p, i) => `, ${p.label.toLowerCase()} = ${player.args[i]}`).join("");
  const { minSize, maxSize, minValue, maxValue, unique } = meta.limits;
  const table = meta.view !== "map";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/hashing"
            className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            ← All hashing problems
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="heading-slab text-3xl sm:text-4xl">{meta.name}</h1>
            <ShareLinkButton />
            <ReportStepButton step={player.currentIndex} totalSteps={player.totalFrames} caption={frame.caption} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
          <Legend color="var(--bar-compare)" label={table ? "Hashed to" : "Current"} />
          <Legend color="var(--bar-pivot)" label="Just added" />
          {table ? <Legend color="var(--bar-swap)" label="Collision" /> : null}
          {table ? null : <Legend color="var(--bar-sorted)" label={op === "two-sum" ? "Match" : "Most frequent"} />}
        </div>
      </header>

      {/* Below `lg` these join the page column, where the code moves under the controls. */}
      <div className="contents gap-6 lg:grid lg:grid-cols-[1.5fr_1fr]">
        <HashCanvas frame={frame} meta={meta} />
        <PseudocodePanel
          pseudocode={meta.pseudocode}
          line={player.quiz.question ? -1 : frame.line}
          code={HASHING_CODE[op]}
        />
      </div>

      <FrameCaption
        caption={frame.caption}
        note={player.quiz.question ? "" : frame.note}
        frameIndex={player.currentIndex}
        totalFrames={player.totalFrames}
      />

      <ProblemControls
        id="hash"
        player={player}
        valuesLabel={table ? "Keys" : "Array"}
        valuesText={player.values.join(", ")}
        placeholder="e.g. 15, 11, 27, 8"
        params={params}
        args={player.args}
        hint={`${minSize}–${maxSize} ${unique ? "unique " : ""}integers, ${minValue}–${maxValue} each. ${meta.hint}`}
        onApply={(text, rawArgs) => {
          const parsed = parseHashValues(op, text);
          if (!parsed.ok) return parsed.error;
          const args = rawArgs.map((a) => (a === "" ? NaN : Number(a)));
          const problem = checkHashArgs(op, parsed.values.length, args);
          if (problem) return problem;
          player.apply(parsed.values, args);
          return null;
        }}
      />

      <TutorPanel
        context={{
          topic: "Hashing",
          algorithmName: meta.name,
          input: `${table ? "keys" : "array"} = [${player.values.join(", ")}]${argsText}`,
          pseudocode: meta.pseudocode,
          code: HASHING_CODE[op],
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
          input: hashingInput(op, player.apply, () => player.args),
        }}
      />

      <AlgorithmInfoCard
        name={meta.name}
        blurb={meta.blurb}
        time={meta.time}
        space={meta.space}
        stats={[
          { label: meta.stepsLabel, value: frame.steps },
          { label: "Result", value: frame.result ?? "-" },
        ]}
      />
    </div>
  );
}
