"use client";

import { useCallback, useMemo, useState } from "react";
import { buildTpFrames, randomTpInput, tpInputOrDefault, type TpKey } from "@/lib/twoPointers";
import { pickQuestions, twoPointerQuestion } from "@/lib/predict";
import { useFramePlayer } from "@/hooks/useFramePlayer";

type Options = {
  problem: TpKey;
  initialValues?: string | null;
  initialArgs?: number[];
};

export function useTwoPointerPlayer({ problem, initialValues, initialArgs }: Options) {
  const [input, setInput] = useState(() => tpInputOrDefault(problem, initialValues, initialArgs));
  const frames = useMemo(() => buildTpFrames(problem, input.items, input.args), [problem, input]);
  const questions = useMemo(() => pickQuestions(frames, twoPointerQuestion(problem)), [frames, problem]);
  const player = useFramePlayer(frames, questions);
  const { reset } = player;

  const apply = useCallback(
    (items: string[], args: number[]) => {
      reset();
      setInput({ items, args });
    },
    [reset],
  );

  const randomize = useCallback(() => {
    const next = randomTpInput(problem);
    apply(next.items, next.args);
  }, [problem, apply]);

  return { ...player, items: input.items, args: input.args, apply, randomize };
}
