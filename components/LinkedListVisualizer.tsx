"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useUrlSync } from "@/hooks/useUrlSync";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { ReportStepButton } from "@/components/FeedbackLink";
import Link from "next/link";
import { LIST_OPS, listParams, type ListOpKey } from "@/lib/linkedLists";
import { useListPlayer } from "@/hooks/useListPlayer";
import { LinkedListCanvas } from "@/components/LinkedListCanvas";
import { FrameCaption } from "@/components/StepNarration";
import { PseudocodePanel } from "@/components/PseudocodePanel";
import { LinkedListControls } from "@/components/LinkedListControls";
import { AlgorithmInfoCard } from "@/components/AlgorithmInfoCard";
import { TutorPanel } from "@/components/tutor/TutorPanel";
import { listInput } from "@/lib/tutor/agent";
import { LINKED_LISTS_CODE } from "@/lib/code/linkedLists";
import { LIST_LIMITS, intListFromParam } from "@/lib/inputs";

export function LinkedListVisualizer({ opKey }: { opKey: ListOpKey }) {
  // The prerendered HTML shows the default run; a shared link's input
  // (?values=…&args=…) is read on the client, inside this boundary.
  return (
    <Suspense fallback={<LinkedListVisualizerInner key={opKey} opKey={opKey} />}>
      <LinkedListVisualizerFromUrl key={opKey} opKey={opKey} />
    </Suspense>
  );
}

function LinkedListVisualizerFromUrl({ opKey }: { opKey: ListOpKey }) {
  const searchParams = useSearchParams();
  return (
    <LinkedListVisualizerInner
      opKey={opKey}
      initialValues={intListFromParam(searchParams.get("values"), LIST_LIMITS)}
      initialArgs={searchParams.get("args")?.split(",").map(Number)}
    />
  );
}

function LinkedListVisualizerInner({
  opKey,
  initialValues,
  initialArgs,
}: {
  opKey: ListOpKey;
  initialValues?: number[];
  initialArgs?: number[];
}) {
  const meta = LIST_OPS[opKey];
  const player = useListPlayer({ op: opKey, initialValues, initialArgs });
  useUrlSync({ values: player.values.join(","), args: player.args.join(",") });
  const frame = player.currentFrame;
  const argsText = listParams(opKey, player.values.length)
    .map((p, i) => `, ${p.label.toLowerCase()} = ${player.args[i]}`)
    .join("");

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/linked-lists"
            className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            ← All linked list operations
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="heading-slab text-3xl sm:text-4xl">{meta.name}</h1>
            <ShareLinkButton />
            <ReportStepButton
              step={player.currentIndex}
              totalSteps={player.totalFrames}
              caption={frame.caption}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
          <Legend color="var(--bar-compare)" label="Current" />
          {opKey === "insert" ? <Legend color="var(--bar-pivot)" label="New node" /> : null}
          {opKey === "delete" ? <Legend color="var(--bar-swap)" label="Deleted" /> : null}
          {opKey === "reverse" ? <Legend color="var(--bar-sorted)" label="Reversed" /> : null}
        </div>
      </header>

      {/* Below `lg` these join the page column, where the code moves under the controls. */}
      <div className="contents gap-6 lg:grid lg:grid-cols-[1.5fr_1fr]">
        <LinkedListCanvas frame={frame} tall={opKey === "insert" || opKey === "delete"} />
        <PseudocodePanel
          pseudocode={meta.pseudocode}
          line={player.quiz.question ? -1 : frame.line}
          code={LINKED_LISTS_CODE[opKey]}
        />
      </div>

      <FrameCaption
        caption={frame.caption}
        note={player.quiz.question ? "" : frame.note}
        frameIndex={player.currentIndex}
        totalFrames={player.totalFrames}
      />

      <LinkedListControls
        opKey={opKey}
        player={player}
        values={player.values}
        args={player.args}
        onApply={player.apply}
      />

      <TutorPanel
        context={{
          topic: "Linked Lists",
          algorithmName: meta.name,
          input: `list = [${player.values.join(", ")}]${argsText}`,
          pseudocode: meta.pseudocode,
          code: LINKED_LISTS_CODE[opKey],
          stepIndex: player.currentIndex,
          totalSteps: player.totalFrames,
          frame: frame,
          previousCaption: player.frames[player.currentIndex - 1]?.caption,
          pendingQuestion: player.quiz.question?.prompt,
        }}
        agent={{
          frames: player.frames,
          goTo: player.goTo,
          play: player.play,
          pause: player.pause,
          setSpeed: player.setSpeed,
          input: listInput(opKey, player.apply, () => player.args),
        }}
      />

      <AlgorithmInfoCard
        name={meta.name}
        blurb={meta.blurb}
        time={meta.time}
        space={meta.space}
        stats={[
          { label: "Links used", value: frame.steps },
          { label: "Result", value: frame.result ?? "-" },
        ]}
      />
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-muted-foreground">
      <span className="inline-block size-3 rounded-sm" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
