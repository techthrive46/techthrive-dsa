"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useUrlSync } from "@/hooks/useUrlSync";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { ReportStepButton } from "@/components/FeedbackLink";
import { GRAPH_LIMITS, GRAPH_OPS, formatEdges, graphNodes, parseEdges, parseStart, type GraphKey } from "@/lib/graphs";
import { useGraphPlayer } from "@/hooks/useGraphPlayer";
import { GraphCanvas } from "@/components/GraphCanvas";
import { FrameCaption } from "@/components/StepNarration";
import { PseudocodePanel } from "@/components/PseudocodePanel";
import { Legend, ProblemControls } from "@/components/ProblemControls";
import { AlgorithmInfoCard } from "@/components/AlgorithmInfoCard";
import { TutorPanel } from "@/components/tutor/TutorPanel";
import { graphInput } from "@/lib/tutor/agent";
import { GRAPHS_CODE } from "@/lib/code/graphs";

export function GraphVisualizer({ op }: { op: GraphKey }) {
  // The prerendered HTML shows the default run; a shared link's input
  // (?edges=…&start=…) is read on the client, inside this boundary.
  return (
    <Suspense fallback={<Inner key={op} op={op} />}>
      <FromUrl key={op} op={op} />
    </Suspense>
  );
}

function FromUrl({ op }: { op: GraphKey }) {
  const searchParams = useSearchParams();
  return <Inner op={op} initialEdges={searchParams.get("edges")} initialStart={searchParams.get("start")} />;
}

function Inner({ op, initialEdges, initialStart }: { op: GraphKey; initialEdges?: string | null; initialStart?: string | null }) {
  const meta = GRAPH_OPS[op];
  const player = useGraphPlayer({ op, initialEdges, initialStart });
  useUrlSync({
    edges: formatEdges(op, player.edges, true),
    start: meta.needsStart ? player.start : null,
  });
  const frame = player.currentFrame;
  const example = meta.directed ? "A>B, B>C" : meta.weighted ? "A-B:4, B-C:2" : "A-B, B-C";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/graphs"
            className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            ← All graph algorithms
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="heading-slab text-3xl sm:text-4xl">{meta.name}</h1>
            <ShareLinkButton />
            <ReportStepButton step={player.currentIndex} totalSteps={player.totalFrames} caption={frame.caption} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
          <Legend color="var(--bar-compare)" label={op === "dfs" ? "On the stack" : "In the queue"} />
          <Legend color="var(--bar-sorted)" label={op === "dijkstra" ? "Settled" : "Done"} />
          {op === "topological-sort" ? null : (
            <Legend color="var(--primary)" label={op === "dijkstra" ? "Shortest path" : "Edge used"} />
          )}
        </div>
      </header>

      {/* Below `lg` these join the page column, where the code moves under the controls. */}
      <div className="contents gap-6 lg:grid lg:grid-cols-[1.5fr_1fr]">
        <GraphCanvas frame={frame} meta={meta} />
        <PseudocodePanel
          pseudocode={meta.pseudocode}
          line={player.quiz.question ? -1 : frame.line}
          code={GRAPHS_CODE[op]}
        />
      </div>

      <FrameCaption
        caption={frame.caption}
        note={player.quiz.question ? "" : frame.note}
        frameIndex={player.currentIndex}
        totalFrames={player.totalFrames}
      />

      <ProblemControls
        id="graph"
        player={player}
        valuesLabel="Edges"
        valuesText={formatEdges(op, player.edges)}
        placeholder={`e.g. ${example}`}
        params={meta.needsStart ? [{ key: "start", label: "Start", min: 0 }] : []}
        args={meta.needsStart ? [player.start] : []}
        textArgs
        hint={`Up to ${GRAPH_LIMITS.maxEdges} edges between nodes A–H, like ${example}. ${meta.hint}`}
        onApply={(text, [startText]) => {
          const parsed = parseEdges(op, text);
          if (!parsed.ok) return parsed.error;
          let start = graphNodes(parsed.edges)[0]!;
          if (meta.needsStart) {
            const s = parseStart(startText ?? "", parsed.edges);
            if (!s.ok) return s.error;
            start = s.start;
          }
          player.apply(parsed.edges, start);
          return null;
        }}
      />

      <TutorPanel
        context={{
          topic: "Graphs",
          algorithmName: meta.name,
          input: `edges = ${formatEdges(op, player.edges)}${meta.needsStart ? `, start = ${player.start}` : ""}`,
          pseudocode: meta.pseudocode,
          code: GRAPHS_CODE[op],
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
          input: graphInput(op, player.apply, () => player.start),
        }}
      />

      <AlgorithmInfoCard
        name={meta.name}
        blurb={meta.blurb}
        time={meta.time}
        space={meta.space}
        stats={[
          { label: "Edges checked", value: frame.steps },
          { label: "Result", value: frame.result ?? "-" },
        ]}
      />
    </div>
  );
}
