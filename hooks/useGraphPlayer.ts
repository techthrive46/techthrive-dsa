"use client";

import { useCallback, useMemo, useState } from "react";
import {
  buildGraphFrames,
  graphInputOrDefault,
  randomGraphInput,
  type EdgeInput,
  type GraphKey,
} from "@/lib/graphs";
import { graphQuestion, pickQuestions } from "@/lib/predict";
import { useFramePlayer } from "@/hooks/useFramePlayer";

type Options = {
  op: GraphKey;
  initialEdges?: string | null;
  initialStart?: string | null;
};

export function useGraphPlayer({ op, initialEdges, initialStart }: Options) {
  const [input, setInput] = useState(() => graphInputOrDefault(op, initialEdges, initialStart));
  const frames = useMemo(() => buildGraphFrames(op, input.edges, input.start), [op, input]);
  const questions = useMemo(() => pickQuestions(frames, graphQuestion(op)), [frames, op]);
  const player = useFramePlayer(frames, questions);
  const { reset } = player;

  const apply = useCallback(
    (edges: EdgeInput[], start: string) => {
      reset();
      setInput({ edges, start });
    },
    [reset],
  );

  const randomize = useCallback(() => {
    const next = randomGraphInput(op);
    apply(next.edges, next.start);
  }, [op, apply]);

  return { ...player, edges: input.edges, start: input.start, apply, randomize };
}
