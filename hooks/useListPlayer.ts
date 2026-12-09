"use client";

import { useCallback, useMemo, useState } from "react";
import {
  buildListFrames,
  listInputOrDefault,
  randomListInput,
  type ListOpKey,
} from "@/lib/linkedLists";
import { listQuestion, pickQuestions } from "@/lib/predict";
import { useFramePlayer } from "@/hooks/useFramePlayer";

type UseListPlayerOptions = {
  op: ListOpKey;
  initialValues?: number[];
  initialArgs?: number[];
};

export function useListPlayer({ op, initialValues, initialArgs }: UseListPlayerOptions) {
  const [input, setInput] = useState(() => listInputOrDefault(op, initialValues, initialArgs));
  const frames = useMemo(() => buildListFrames(op, input.values, input.args), [op, input]);
  const questions = useMemo(() => pickQuestions(frames, listQuestion(op)), [frames, op]);
  const player = useFramePlayer(frames, questions);
  const { reset } = player;

  const apply = useCallback(
    (values: number[], args: number[]) => {
      reset();
      setInput({ values, args });
    },
    [reset],
  );

  const randomize = useCallback(() => {
    const next = randomListInput(op);
    apply(next.values, next.args);
  }, [op, apply]);

  return { ...player, values: input.values, args: input.args, apply, randomize };
}
